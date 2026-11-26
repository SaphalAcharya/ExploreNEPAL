from django.contrib import admin

from .models import BookingRequest, ContactMessage, NewsletterSubscription, Trek


@admin.register(Trek)
class TrekAdmin(admin.ModelAdmin):
    """Make trek content searchable and easy to maintain."""

    list_display = ("name", "location", "days", "difficulty", "price", "is_active")
    list_filter = ("is_active", "difficulty", "location")
    search_fields = ("name", "slug", "region", "location")
    prepopulated_fields = {"slug": ("name",)}
    ordering = ("name",)


@admin.register(BookingRequest)
class BookingRequestAdmin(admin.ModelAdmin):
    """Give staff a chronological, searchable booking request inbox."""

    list_display = (
        "id",
        "first_name",
        "last_name",
        "email",
        "trek",
        "preferred_start_date",
        "travelers",
        "status",
        "created_at",
    )
    list_filter = ("status", "preferred_start_date", "created_at")
    search_fields = ("first_name", "last_name", "email", "phone", "trek__name")
    readonly_fields = ("created_at", "updated_at")
    ordering = ("-created_at",)


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    """Give staff a searchable inbox for contact requests."""

    list_display = ("id", "name", "email", "interest", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("name", "email", "message", "interest__name")
    readonly_fields = ("created_at", "updated_at")
    ordering = ("-created_at",)


@admin.register(NewsletterSubscription)
class NewsletterSubscriptionAdmin(admin.ModelAdmin):
    """Let staff manage opt-in status and find newsletter subscribers."""

    list_display = ("email", "is_active", "created_at")
    list_filter = ("is_active", "created_at")
    search_fields = ("email",)
    readonly_fields = ("created_at",)
    ordering = ("-created_at",)
