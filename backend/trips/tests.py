from datetime import timedelta

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient, APITestCase

from .models import BookingRequest, ContactMessage, NewsletterSubscription, Trek


class PublicApiTests(APITestCase):
    """Verify public catalog and inquiry API behavior."""

    @classmethod
    def setUpTestData(cls):
        """Create a catalog record used by the API scenarios."""
        cls.customer = get_user_model().objects.create_user(
            username="customer@example.com",
            email="customer@example.com",
            password="Secure-Customer-Password-928!",
            first_name="Ari",
            last_name="Traveler",
        )
        cls.trek = Trek.objects.create(
            slug="api-test-trek",
            name="API Test Trek",
            region="Everest - Khumbu",
            location="Everest Region",
            days=8,
            difficulty=Trek.Difficulty.MODERATE,
            price="1000.00",
            rating="4.90",
            reviews=10,
            elevation="4,000 m",
            image="https://example.com/trek.jpg",
            description="A test itinerary for API verification.",
            highlights=["Test highlight"],
            itinerary=["Day one"],
        )

    def test_trek_list_supports_search_and_only_returns_active_treks(self):
        """Search returns matching active catalog records and excludes hidden records."""
        Trek.objects.create(
            slug="inactive-trek",
            name="Inactive Trek",
            region="Hidden Region",
            location="Hidden Region",
            days=5,
            difficulty=Trek.Difficulty.EASY,
            price="500.00",
            rating="4.00",
            elevation="2,000 m",
            image="https://example.com/hidden.jpg",
            description="Not currently available.",
            is_active=False,
        )
        response = self.client.get("/api/treks/?q=API%20Test")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["slug"], self.trek.slug)

    def test_trek_detail_uses_slug(self):
        """The public slug resolves to the matching itinerary."""
        response = self.client.get(f"/api/treks/{self.trek.slug}/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["itinerary"], ["Day one"])

    def test_valid_booking_is_persisted_as_a_request(self):
        """A valid booking form creates an unconfirmed request for staff."""
        self.client.force_login(self.customer)
        response = self.client.post(
            "/api/bookings/",
            {
                "trek": self.trek.slug,
                "first_name": "Ari",
                "last_name": "Traveler",
                "email": "ari@example.com",
                "phone": "+1 555 123 4567",
                "preferred_start_date": (timezone.localdate() + timedelta(days=30)).isoformat(),
                "travelers": 2,
                "notes": "Vegetarian meals, please.",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["status"], BookingRequest.Status.NEW)
        self.assertEqual(BookingRequest.objects.count(), 1)
        self.assertEqual(BookingRequest.objects.get().trek, self.trek)
        self.assertEqual(BookingRequest.objects.get().user, self.customer)

    def test_invalid_booking_is_rejected_without_saving(self):
        """Past dates and out-of-range group sizes are rejected."""
        self.client.force_login(self.customer)
        response = self.client.post(
            "/api/bookings/",
            {
                "trek": self.trek.slug,
                "first_name": "Ari",
                "last_name": "Traveler",
                "email": "ari@example.com",
                "phone": "+1 555 123 4567",
                "preferred_start_date": (timezone.localdate() - timedelta(days=1)).isoformat(),
                "travelers": 11,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(BookingRequest.objects.count(), 0)

    def test_guest_cannot_create_a_booking(self):
        """Anonymous visitors must sign in before submitting a booking request."""
        response = self.client.post(
            "/api/bookings/",
            {
                "trek": self.trek.slug,
                "first_name": "Ari",
                "last_name": "Traveler",
                "email": "ari@example.com",
                "phone": "+1 555 123 4567",
                "preferred_start_date": (timezone.localdate() + timedelta(days=30)).isoformat(),
                "travelers": 2,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(BookingRequest.objects.count(), 0)

    def test_customer_can_only_see_their_own_bookings(self):
        """The signed-in customer's booking list is scoped to their account."""
        other_user = get_user_model().objects.create_user(
            username="other@example.com",
            email="other@example.com",
            password="Secure-Other-Password-837!",
        )
        booking_values = {
            "trek": self.trek,
            "first_name": "Ari",
            "last_name": "Traveler",
            "email": "ari@example.com",
            "phone": "+1 555 123 4567",
            "preferred_start_date": timezone.localdate() + timedelta(days=30),
            "travelers": 2,
        }
        BookingRequest.objects.create(user=self.customer, **booking_values)
        BookingRequest.objects.create(
            user=other_user,
            **{**booking_values, "email": "other@example.com"},
        )
        self.client.force_login(self.customer)

        response = self.client.get("/api/my-bookings/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["trek_name"], self.trek.name)

    def test_contact_message_is_saved_with_optional_interest(self):
        """A contact request without a selected trek remains valid and is stored."""
        response = self.client.post(
            "/api/contact-messages/",
            {
                "name": "  Alex Guest  ",
                "email": "alex@example.com",
                "interest": None,
                "message": "  I would like help choosing a trek.  ",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ContactMessage.objects.count(), 1)
        self.assertEqual(ContactMessage.objects.get().name, "Alex Guest")
        self.assertIsNone(ContactMessage.objects.get().interest)

    def test_contact_rejects_non_json_form_posts(self):
        """Only JSON submissions are accepted for anonymous write endpoints."""
        response = self.client.post(
            "/api/contact-messages/",
            {"name": "Alex Guest", "email": "alex@example.com", "message": "A message long enough."},
            content_type="application/x-www-form-urlencoded",
        )

        self.assertEqual(response.status_code, status.HTTP_415_UNSUPPORTED_MEDIA_TYPE)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_contact_rejects_short_messages(self):
        """Server-side validation enforces the same minimum as the contact form."""
        response = self.client.post(
            "/api/contact-messages/",
            {"name": "Alex Guest", "email": "alex@example.com", "message": "Short"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_seeded_catalog_is_available(self):
        """A new database receives the eight itineraries used by the site."""
        self.assertEqual(Trek.objects.filter(is_active=True).count(), 9)
        self.assertTrue(Trek.objects.filter(slug="everest-base-camp", is_active=True).exists())

    def test_health_check_reports_database_readiness(self):
        """The health endpoint responds when the database can execute a query."""
        response = self.client.get("/api/health/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.json(), {"status": "ok"})

    def test_newsletter_subscription_is_idempotent(self):
        """Repeat subscriptions do not reveal whether an address was already stored."""
        for _ in range(2):
            response = self.client.post(
                "/api/newsletter-subscriptions/",
                {"email": "News@example.com"},
                format="json",
            )
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
            self.assertEqual(response.data, {"detail": "Thanks for subscribing."})

        self.assertEqual(NewsletterSubscription.objects.count(), 1)


class AccountAndStaffApiTests(APITestCase):
    """Verify session authentication, registration, and staff-only dashboard APIs."""

    @classmethod
    def setUpTestData(cls):
        """Create a trek and staff account for dashboard permission tests."""
        cls.trek = Trek.objects.create(
            slug="staff-test-trek",
            name="Staff Test Trek",
            region="Everest",
            location="Everest Region",
            days=5,
            difficulty=Trek.Difficulty.EASY,
            price="500.00",
            rating="4.50",
            elevation="3,000 m",
            image="https://example.com/staff-trek.jpg",
            description="A trek used in staff API tests.",
            highlights=["Test highlight"],
            itinerary=["Day one"],
        )
        cls.staff = get_user_model().objects.create_user(
            username="staff-login",
            email="staff@example.com",
            password="Secure-Staff-Password-928!",
            is_staff=True,
        )

    def test_register_login_and_logout_with_csrf_protection(self):
        """A customer can register, use their session, and log out with CSRF checks enabled."""
        client = APIClient(enforce_csrf_checks=True)
        csrf = client.get("/api/auth/csrf/").data["csrfToken"]
        response = client.post(
            "/api/auth/register/",
            {
                "email": "new-traveler@example.com",
                "first_name": "New",
                "last_name": "Traveler",
                "password": "Strong-Unique-Password-987!",
            },
            format="json",
            HTTP_X_CSRFTOKEN=csrf,
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["user"]["email"], "new-traveler@example.com")
        self.assertFalse(response.data["user"]["is_staff"])
        self.assertTrue(client.get("/api/auth/me/").data["authenticated"])

        csrf = response.data["csrfToken"]
        logout_response = client.post(
            "/api/auth/logout/",
            {},
            format="json",
            HTTP_X_CSRFTOKEN=csrf,
        )
        self.assertEqual(logout_response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(client.get("/api/auth/me/").data["authenticated"])

        csrf = client.get("/api/auth/csrf/").data["csrfToken"]
        login_response = client.post(
            "/api/auth/login/",
            {"email": "NEW-TRAVELER@example.com", "password": "Strong-Unique-Password-987!"},
            format="json",
            HTTP_X_CSRFTOKEN=csrf,
        )
        self.assertEqual(login_response.status_code, status.HTTP_200_OK)
        self.assertTrue(client.get("/api/auth/me/").data["authenticated"])

    def test_registration_requires_csrf_token(self):
        """Anonymous account creation is rejected without a valid CSRF token."""
        client = APIClient(enforce_csrf_checks=True)

        response = client.post(
            "/api/auth/register/",
            {
                "email": "csrf@example.com",
                "first_name": "Csrf",
                "last_name": "Check",
                "password": "Strong-Unique-Password-987!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertFalse(get_user_model().objects.filter(email="csrf@example.com").exists())

    def test_staff_dashboard_api_is_staff_only(self):
        """A regular customer cannot access the staff booking management API."""
        customer = get_user_model().objects.create_user(
            username="customer@example.com",
            email="customer@example.com",
            password="Secure-Customer-Password-928!",
        )
        client = APIClient()
        client.force_login(customer)

        self.assertEqual(client.get("/api/staff/bookings/").status_code, status.HTTP_403_FORBIDDEN)

        customer.is_staff = True
        customer.save(update_fields=["is_staff"])
        response = client.get("/api/staff/bookings/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_staff_can_review_booking_and_manage_treks(self):
        """Staff can update request status and edit public trek information."""
        booking = BookingRequest.objects.create(
            trek=self.trek,
            user=self.staff,
            first_name="Staff",
            last_name="Customer",
            email="staff@example.com",
            phone="+1 555 123 4567",
            preferred_start_date=timezone.localdate() + timedelta(days=30),
            travelers=1,
        )
        self.client.force_login(self.staff)

        booking_response = self.client.patch(
            f"/api/staff/bookings/{booking.id}/",
            {"status": BookingRequest.Status.REVIEWING},
            format="json",
        )
        trek_response = self.client.patch(
            f"/api/staff/treks/{self.trek.id}/",
            {"price": "725.00"},
            format="json",
        )

        self.assertEqual(booking_response.status_code, status.HTTP_200_OK)
        self.assertEqual(booking_response.data["status"], BookingRequest.Status.REVIEWING)
        self.assertEqual(trek_response.status_code, status.HTTP_200_OK)
        self.assertEqual(str(trek_response.data["price"]), "725.00")

        delete_response = self.client.delete(f"/api/staff/treks/{self.trek.id}/")
        self.assertEqual(delete_response.status_code, status.HTTP_409_CONFLICT)
        self.assertTrue(Trek.objects.filter(pk=self.trek.pk).exists())

    def test_staff_can_review_contact_and_newsletter_records(self):
        """The dashboard's remaining management tabs can load and update their records."""
        contact = ContactMessage.objects.create(
            name="Guest",
            email="guest@example.com",
            interest=self.trek,
            message="Please send more details about this trek.",
        )
        subscription = NewsletterSubscription.objects.create(email="subscriber@example.com")
        self.client.force_login(self.staff)

        contacts_response = self.client.get("/api/staff/contacts/")
        newsletter_response = self.client.get("/api/staff/newsletter-subscriptions/")
        contact_update = self.client.patch(
            f"/api/staff/contacts/{contact.id}/",
            {"status": ContactMessage.Status.RESPONDED},
            format="json",
        )
        subscription_update = self.client.patch(
            f"/api/staff/newsletter-subscriptions/{subscription.id}/",
            {"is_active": False},
            format="json",
        )

        self.assertEqual(contacts_response.status_code, status.HTTP_200_OK)
        self.assertEqual(newsletter_response.status_code, status.HTTP_200_OK)
        self.assertEqual(contact_update.data["status"], ContactMessage.Status.RESPONDED)
        self.assertFalse(subscription_update.data["is_active"])

    def test_staff_can_sign_in_using_email_even_when_username_is_different(self):
        """Django admin staff accounts are authenticated by their email address."""
        client = APIClient(enforce_csrf_checks=True)
        csrf = client.get("/api/auth/csrf/").data["csrfToken"]

        response = client.post(
            "/api/auth/login/",
            {"email": self.staff.email, "password": "Secure-Staff-Password-928!"},
            format="json",
            HTTP_X_CSRFTOKEN=csrf,
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["user"]["is_staff"])
        self.assertTrue(client.get("/api/auth/me/").data["authenticated"])
