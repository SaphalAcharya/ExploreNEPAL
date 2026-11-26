from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    BookingRequestCreateView,
    CurrentUserView,
    ContactMessageCreateView,
    CsrfTokenView,
    LoginView,
    LogoutView,
    NewsletterSubscriptionCreateView,
    CustomerBookingListView,
    RegistrationView,
    StaffBookingViewSet,
    StaffContactViewSet,
    StaffNewsletterViewSet,
    StaffTrekViewSet,
    TrekDetailView,
    TrekListView,
    health_check,
)

staff_router = DefaultRouter()
staff_router.register("staff/bookings", StaffBookingViewSet, basename="staff-booking")
staff_router.register("staff/contacts", StaffContactViewSet, basename="staff-contact")
staff_router.register(
    "staff/newsletter-subscriptions",
    StaffNewsletterViewSet,
    basename="staff-newsletter",
)
staff_router.register("staff/treks", StaffTrekViewSet, basename="staff-trek")

urlpatterns = [
    path("health/", health_check, name="health-check"),
    path("auth/csrf/", CsrfTokenView.as_view(), name="auth-csrf"),
    path("auth/register/", RegistrationView.as_view(), name="auth-register"),
    path("auth/login/", LoginView.as_view(), name="auth-login"),
    path("auth/me/", CurrentUserView.as_view(), name="auth-current-user"),
    path("auth/logout/", LogoutView.as_view(), name="auth-logout"),
    path("treks/", TrekListView.as_view(), name="trek-list"),
    path("treks/<slug:slug>/", TrekDetailView.as_view(), name="trek-detail"),
    path("bookings/", BookingRequestCreateView.as_view(), name="booking-create"),
    path("my-bookings/", CustomerBookingListView.as_view(), name="my-bookings"),
    path("contact-messages/", ContactMessageCreateView.as_view(), name="contact-create"),
    path("newsletter-subscriptions/", NewsletterSubscriptionCreateView.as_view(), name="newsletter-subscribe"),
] + staff_router.urls
