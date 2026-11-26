import logging

from django.contrib.auth import authenticate, get_user_model, login, logout
from django.db.models.deletion import ProtectedError
from django.db import DatabaseError, connection
from django.db.models import Q
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect
from rest_framework import generics, status, viewsets
from rest_framework.authentication import SessionAuthentication
from rest_framework.exceptions import APIException
from rest_framework.parsers import JSONParser
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import BookingRequest, ContactMessage, NewsletterSubscription, Trek
from .serializers import (
    BookingRequestSerializer,
    ContactMessageSerializer,
    CustomerBookingSerializer,
    LoginSerializer,
    NewsletterSubscriptionSerializer,
    RegistrationSerializer,
    StaffBookingSerializer,
    StaffContactSerializer,
    StaffNewsletterSerializer,
    StaffTrekSerializer,
    TrekSerializer,
    UserSerializer,
)

logger = logging.getLogger(__name__)


class TrekHasBookingsError(APIException):
    """Return a conflict when staff try to delete a trek with booking history."""

    status_code = status.HTTP_409_CONFLICT
    default_detail = "This trek has booking requests and cannot be deleted. Hide it instead."
    default_code = "trek_has_bookings"


class CsrfTokenView(APIView):
    """Issue a CSRF token for cross-origin browser login and form requests."""

    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request):
        """Return the token and let Django set the matching CSRF cookie."""
        return Response({"csrfToken": get_token(request)})


@method_decorator(csrf_protect, name="dispatch")
class RegistrationView(APIView):
    """Create and sign in a customer account using a CSRF-protected session."""

    authentication_classes = []
    permission_classes = [AllowAny]
    parser_classes = [JSONParser]

    def post(self, request):
        """Create a validated account, start its session, and return a fresh CSRF token."""
        serializer = RegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        login(request, user)
        return Response(
            {"user": UserSerializer(user).data, "csrfToken": get_token(request)},
            status=status.HTTP_201_CREATED,
        )


@method_decorator(csrf_protect, name="dispatch")
class LoginView(APIView):
    """Authenticate a customer by email and establish a Django session."""

    authentication_classes = []
    permission_classes = [AllowAny]
    parser_classes = [JSONParser]

    def post(self, request):
        """Validate credentials and return a generic error for all failed logins."""
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].strip().casefold()
        account = get_user_model().objects.filter(email__iexact=email).order_by("pk").first()
        user = authenticate(
            request,
            username=account.get_username() if account else email,
            password=serializer.validated_data["password"],
        )
        if user is None:
            return Response(
                {"detail": "Invalid email or password."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        login(request, user)
        return Response({"user": UserSerializer(user).data, "csrfToken": get_token(request)})


class CurrentUserView(APIView):
    """Return the active session profile or an anonymous status."""

    authentication_classes = [SessionAuthentication]
    permission_classes = [AllowAny]

    def get(self, request):
        """Expose only the minimum fields needed for frontend navigation and access control."""
        if not request.user.is_authenticated:
            return Response({"authenticated": False})
        return Response({"authenticated": True, "user": UserSerializer(request.user).data})


@method_decorator(csrf_protect, name="dispatch")
class LogoutView(APIView):
    """End the current Django session, including an already-expired one."""

    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        """Clear any server-side session and return an empty success response."""
        logout(request)
        return Response(status=status.HTTP_204_NO_CONTENT)


class TrekListView(generics.ListAPIView):
    """Return active treks with search, region, difficulty, and sort filters."""

    serializer_class = TrekSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        """Apply only supported query parameters so arbitrary ordering is impossible."""
        queryset = Trek.objects.filter(is_active=True)
        params = self.request.query_params
        search = params.get("q", "").strip()
        region = params.get("region", "").strip()
        difficulty = params.get("difficulty", "").strip()

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(region__icontains=search)
                | Q(location__icontains=search)
                | Q(description__icontains=search)
            )
        if region:
            queryset = queryset.filter(location__iexact=region)
        if difficulty in Trek.Difficulty.values:
            queryset = queryset.filter(difficulty=difficulty)

        ordering = params.get("ordering", "")
        allowed_ordering = {
            "price": "price",
            "-price": "-price",
            "days": "days",
            "-days": "-days",
            "name": "name",
            "-name": "-name",
        }
        if ordering in allowed_ordering:
            queryset = queryset.order_by(allowed_ordering[ordering])
        return queryset


class TrekDetailView(generics.RetrieveAPIView):
    """Return one active trek identified by its public slug."""

    serializer_class = TrekSerializer
    permission_classes = [AllowAny]
    queryset = Trek.objects.filter(is_active=True)
    lookup_field = "slug"


class BookingRequestCreateView(generics.CreateAPIView):
    """Accept an authenticated booking request, without confirming availability."""

    serializer_class = BookingRequestSerializer
    authentication_classes = [SessionAuthentication]
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser]

    def perform_create(self, serializer):
        """Associate each request with the authenticated customer who submitted it."""
        serializer.save(user=self.request.user)


class CustomerBookingListView(generics.ListAPIView):
    """List only the booking requests belonging to the signed-in customer."""

    serializer_class = CustomerBookingSerializer
    authentication_classes = [SessionAuthentication]
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """Scope every query to the current session user."""
        return BookingRequest.objects.filter(user=self.request.user).select_related("trek")


class ContactMessageCreateView(generics.CreateAPIView):
    """Accept a contact request and retain it for staff follow-up."""

    serializer_class = ContactMessageSerializer
    permission_classes = [AllowAny]
    queryset = ContactMessage.objects.all()
    parser_classes = [JSONParser]


class NewsletterSubscriptionCreateView(generics.CreateAPIView):
    """Subscribe an email address or reactivate an existing subscription."""

    serializer_class = NewsletterSubscriptionSerializer
    permission_classes = [AllowAny]
    parser_classes = [JSONParser]


class StaffBookingViewSet(viewsets.ModelViewSet):
    """Let staff review booking requests and update their workflow status."""

    serializer_class = StaffBookingSerializer
    authentication_classes = [SessionAuthentication]
    permission_classes = [IsAdminUser]
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        """Load trek and customer relations efficiently for dashboard rows."""
        return BookingRequest.objects.select_related("trek", "user")


class StaffContactViewSet(viewsets.ModelViewSet):
    """Let staff review contact requests and mark their response status."""

    serializer_class = StaffContactSerializer
    authentication_classes = [SessionAuthentication]
    permission_classes = [IsAdminUser]
    http_method_names = ["get", "patch", "head", "options"]
    queryset = ContactMessage.objects.select_related("interest")


class StaffNewsletterViewSet(viewsets.ModelViewSet):
    """Let staff review subscribers and update subscription state."""

    serializer_class = StaffNewsletterSerializer
    authentication_classes = [SessionAuthentication]
    permission_classes = [IsAdminUser]
    http_method_names = ["get", "patch", "head", "options"]
    queryset = NewsletterSubscription.objects.all()


class StaffTrekViewSet(viewsets.ModelViewSet):
    """Allow staff to create, edit, activate, and remove trek catalog entries."""

    serializer_class = StaffTrekSerializer
    authentication_classes = [SessionAuthentication]
    permission_classes = [IsAdminUser]
    queryset = Trek.objects.all()

    def perform_destroy(self, instance):
        """Preserve booking history and give staff an actionable deletion error."""
        try:
            instance.delete()
        except ProtectedError as error:
            raise TrekHasBookingsError() from error

def health_check(request):
    """Return readiness only when the configured database connection is healthy."""
    if request.method != "GET":
        return JsonResponse({"detail": "Method not allowed."}, status=405)
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
    except DatabaseError:
        logger.exception("Health check could not reach the database.")
        return JsonResponse({"status": "unhealthy"}, status=503)
    return JsonResponse({"status": "ok"})
