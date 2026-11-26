import re

from django.contrib.auth import get_user_model, password_validation
from django.db.models import Q
from django.utils import timezone
from rest_framework import serializers

from .models import BookingRequest, ContactMessage, NewsletterSubscription, Trek

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """Expose the signed-in user's safe profile fields."""

    class Meta:
        model = User
        fields = ("id", "email", "first_name", "last_name", "is_staff")
        read_only_fields = fields


class RegistrationSerializer(serializers.Serializer):
    """Validate an email-based customer account before creating it."""

    email = serializers.EmailField()
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True, trim_whitespace=False, style={"input_type": "password"})

    def validate_email(self, value):
        """Normalize email and reject addresses already used as an account name."""
        normalized = value.strip().casefold()
        if User.objects.filter(
            Q(username__iexact=normalized) | Q(email__iexact=normalized)
        ).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return normalized

    def validate(self, attrs):
        """Check the password against Django's policy and the proposed user profile."""
        candidate = User(
            username=attrs["email"],
            email=attrs["email"],
            first_name=attrs["first_name"],
            last_name=attrs["last_name"],
        )
        password_validation.validate_password(attrs["password"], user=candidate)
        return attrs

    def create(self, validated_data):
        """Create a customer account using its normalized email as the username."""
        email = validated_data["email"]
        return User.objects.create_user(
            username=email,
            email=email,
            first_name=validated_data["first_name"].strip(),
            last_name=validated_data["last_name"].strip(),
            password=validated_data["password"],
        )


class LoginSerializer(serializers.Serializer):
    """Validate credentials and authenticate users by email address."""

    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)


class TrekSerializer(serializers.ModelSerializer):
    """Expose the public fields required to render a trek card and itinerary."""

    class Meta:
        model = Trek
        fields = (
            "id",
            "slug",
            "name",
            "region",
            "location",
            "days",
            "difficulty",
            "price",
            "rating",
            "reviews",
            "elevation",
            "image",
            "description",
            "highlights",
            "itinerary",
        )


class BookingRequestSerializer(serializers.ModelSerializer):
    """Validate a visitor's trek request before saving it for staff follow-up."""

    trek = serializers.SlugRelatedField(slug_field="slug", queryset=Trek.objects.filter(is_active=True))

    class Meta:
        model = BookingRequest
        fields = (
            "id",
            "trek",
            "first_name",
            "last_name",
            "email",
            "phone",
            "preferred_start_date",
            "travelers",
            "notes",
            "status",
            "created_at",
        )
        read_only_fields = ("id", "status", "created_at")

    def validate_preferred_start_date(self, value):
        """Reject start dates in the past using the configured Nepal timezone."""
        if value < timezone.localdate():
            raise serializers.ValidationError("The preferred start date cannot be in the past.")
        return value

    def validate_phone(self, value):
        """Accept common international phone formats with at least seven digits."""
        normalized = value.strip()
        if not re.fullmatch(r"\+?[\d\s().-]{7,32}", normalized):
            raise serializers.ValidationError("Enter a valid phone number.")
        if sum(character.isdigit() for character in normalized) < 7:
            raise serializers.ValidationError("Enter a valid phone number.")
        return normalized

    def validate_first_name(self, value):
        """Remove accidental surrounding whitespace from a submitted name."""
        return value.strip()

    def validate_last_name(self, value):
        """Remove accidental surrounding whitespace from a submitted name."""
        return value.strip()

    def validate_notes(self, value):
        """Normalize optional notes and keep empty submissions as an empty string."""
        return value.strip()


class ContactMessageSerializer(serializers.ModelSerializer):
    """Validate and save a visitor's message and optional trek interest."""

    interest = serializers.SlugRelatedField(
        slug_field="slug",
        queryset=Trek.objects.filter(is_active=True),
        required=False,
        allow_null=True,
    )

    class Meta:
        model = ContactMessage
        fields = ("id", "name", "email", "interest", "message", "status", "created_at")
        read_only_fields = ("id", "status", "created_at")

    def validate_name(self, value):
        """Remove accidental surrounding whitespace from the sender's name."""
        return value.strip()

    def validate_message(self, value):
        """Trim a message before saving while retaining its useful line breaks."""
        message = value.strip()
        if len(message) < 10:
            raise serializers.ValidationError("Message must contain at least 10 characters.")
        return message


class NewsletterSubscriptionSerializer(serializers.ModelSerializer):
    """Create or reactivate a newsletter subscription without exposing account state."""

    email = serializers.EmailField(validators=[])

    class Meta:
        model = NewsletterSubscription
        fields = ("email",)

    def validate_email(self, value):
        """Normalize addresses so one person cannot subscribe with case variants."""
        return value.strip().casefold()

    def create(self, validated_data):
        """Create a subscription or reactivate an existing unsubscribed address."""
        subscription, _created = NewsletterSubscription.objects.update_or_create(
            email=validated_data["email"],
            defaults={"is_active": True},
        )
        return subscription

    def to_representation(self, instance):
        """Return the same non-identifying success message for new and existing addresses."""
        return {"detail": "Thanks for subscribing."}


class CustomerBookingSerializer(serializers.ModelSerializer):
    """Expose a customer's own booking request without staff-only operations."""

    trek_name = serializers.CharField(source="trek.name", read_only=True)

    class Meta:
        model = BookingRequest
        fields = (
            "id",
            "trek",
            "trek_name",
            "preferred_start_date",
            "travelers",
            "status",
            "created_at",
        )
        read_only_fields = fields


class StaffBookingSerializer(serializers.ModelSerializer):
    """Expose booking details while allowing staff to change only the status."""

    trek_name = serializers.CharField(source="trek.name", read_only=True)
    customer_email = serializers.EmailField(source="user.email", read_only=True, allow_null=True)

    class Meta:
        model = BookingRequest
        fields = (
            "id",
            "first_name",
            "last_name",
            "email",
            "phone",
            "customer_email",
            "trek",
            "trek_name",
            "preferred_start_date",
            "travelers",
            "notes",
            "status",
            "created_at",
        )
        read_only_fields = tuple(field for field in fields if field != "status")


class StaffContactSerializer(serializers.ModelSerializer):
    """Expose contact messages while allowing staff to change only their status."""

    interest_name = serializers.CharField(source="interest.name", read_only=True, allow_null=True)

    class Meta:
        model = ContactMessage
        fields = ("id", "name", "email", "interest_name", "message", "status", "created_at")
        read_only_fields = tuple(field for field in fields if field != "status")


class StaffNewsletterSerializer(serializers.ModelSerializer):
    """Allow staff to review subscriptions and update their active state."""

    class Meta:
        model = NewsletterSubscription
        fields = ("id", "email", "is_active", "created_at")
        read_only_fields = ("id", "email", "created_at")


class StaffTrekSerializer(serializers.ModelSerializer):
    """Allow staff to create and maintain all fields in the public trek catalog."""

    class Meta:
        model = Trek
        fields = (
            "id",
            "slug",
            "name",
            "region",
            "location",
            "days",
            "difficulty",
            "price",
            "rating",
            "reviews",
            "elevation",
            "image",
            "description",
            "highlights",
            "itinerary",
            "is_active",
        )
        read_only_fields = ("id",)
