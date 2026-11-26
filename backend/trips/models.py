from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.conf import settings


class Trek(models.Model):
    """A bookable Nepal trekking itinerary shown in the public catalog."""

    class Difficulty(models.TextChoices):
        EASY = "Easy", "Easy"
        MODERATE = "Moderate", "Moderate"
        CHALLENGING = "Challenging", "Challenging"

    slug = models.SlugField(max_length=100, unique=True)
    name = models.CharField(max_length=160)
    region = models.CharField(max_length=120)
    location = models.CharField(max_length=120)
    days = models.PositiveSmallIntegerField(validators=[MinValueValidator(1)])
    difficulty = models.CharField(max_length=20, choices=Difficulty.choices)
    price = models.DecimalField(max_digits=9, decimal_places=2, validators=[MinValueValidator(0)])
    rating = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        validators=[MinValueValidator(0), MaxValueValidator(5)],
    )
    reviews = models.PositiveIntegerField(default=0)
    elevation = models.CharField(max_length=40)
    image = models.URLField(max_length=500)
    description = models.TextField()
    highlights = models.JSONField(default=list)
    itinerary = models.JSONField(default=list)
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]
        indexes = [models.Index(fields=["is_active", "location"])]

    def __str__(self):
        """Return the trek name for admin lists and logs."""
        return self.name


class BookingRequest(models.Model):
    """A request for the team to arrange a trek; it is not a confirmed booking."""

    class Status(models.TextChoices):
        NEW = "new", "New"
        REVIEWING = "reviewing", "Reviewing"
        CONFIRMED = "confirmed", "Confirmed"
        DECLINED = "declined", "Declined"

    trek = models.ForeignKey(Trek, on_delete=models.PROTECT, related_name="booking_requests")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="trek_booking_requests",
        null=True,
        blank=True,
    )
    first_name = models.CharField(max_length=80)
    last_name = models.CharField(max_length=80)
    email = models.EmailField()
    phone = models.CharField(max_length=32)
    preferred_start_date = models.DateField()
    travelers = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)]
    )
    notes = models.TextField(blank=True, max_length=2000)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.NEW, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        """Show the traveler and trek in the Django admin."""
        return f"{self.first_name} {self.last_name} - {self.trek.name}"


class ContactMessage(models.Model):
    """A visitor's contact request, optionally associated with a trek."""

    class Status(models.TextChoices):
        NEW = "new", "New"
        RESPONDED = "responded", "Responded"
        CLOSED = "closed", "Closed"

    name = models.CharField(max_length=120)
    email = models.EmailField()
    interest = models.ForeignKey(
        Trek,
        on_delete=models.SET_NULL,
        related_name="contact_messages",
        null=True,
        blank=True,
    )
    message = models.TextField(max_length=5000)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.NEW, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        """Show a short identifying label in the Django admin."""
        return f"{self.name} - {self.email}"


class NewsletterSubscription(models.Model):
    """An email address subscribed to the site's occasional newsletter."""

    email = models.EmailField(unique=True)
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        """Return the subscriber address for the admin."""
        return self.email
