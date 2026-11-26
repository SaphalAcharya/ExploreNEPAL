# Explore Nepal API

Django REST API for the Explore Nepal trekking site. The API stores the trek
catalog, booking requests, contact messages, and newsletter subscriptions in
MySQL. Public booking submissions are requests for staff follow-up; this API
does not take payment or confirm availability.

## Features

- Searchable, filterable, paginated trek catalog with a seeded catalog of eight itineraries.
- Validated booking and contact forms, available to staff in Django admin.
- Idempotent newsletter subscription endpoint and admin opt-in management.
- Health/readiness endpoint, API throttling, configurable CORS, production security settings,
  structured application logging, and WhiteNoise-hosted Django admin assets.
- MySQL configuration for deployments and SQLite defaults for quick local tests.

## Local setup (Windows)

This option runs MySQL, Django, and Vite directly on your desktop.

1. Install MySQL Server 8 and make sure its Windows service is running. This
   project machine has a service named `MySQL80`; if it is stopped, open
   PowerShell as Administrator and run:

   ```powershell
   Start-Service MySQL80
   ```

   Or open Windows Services (`services.msc`), find `MySQL80`, and choose **Start**.
   Starting a Windows service requires appropriate permissions.

2. In MySQL Workbench, connect to your local server (usually `localhost:3306`)
   and run this SQL. Replace the example password with a strong local password:

   ```powershell
   CREATE DATABASE IF NOT EXISTS explore_nepal
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;
   CREATE USER 'explore_nepal'@'127.0.0.1'
     IDENTIFIED BY 'replace-with-a-strong-local-password';
   GRANT ALL PRIVILEGES ON explore_nepal.* TO 'explore_nepal'@'127.0.0.1';
   ```

3. Open a regular PowerShell terminal in the backend folder:

   ```powershell
   Set-Location "C:\Users\ASUS\Desktop\explore nepal\backend"
   Copy-Item .env.example .env
   notepad .env
   ```

   Set `DB_ENGINE=mysql`, `DB_NAME=explore_nepal`, `DB_USER=explore_nepal`,
   `DB_PASSWORD` to the password from the SQL above, `DB_HOST=127.0.0.1`, and
   `DB_PORT=3306`. Also replace `DJANGO_SECRET_KEY` with a random local secret.
   Keep `.env` private; it is excluded from Git.

4. Install and start the Django API:

   ```powershell
   py -3.12 -m venv .venv
   .\.venv\Scripts\Activate.ps1
   python -m pip install -r requirements.txt
   python manage.py migrate
   python manage.py createsuperuser
   python manage.py runserver
   ```

   When creating the superuser, enter an email address. Use that email and
   password to sign in to the React staff dashboard.

   If PowerShell blocks activation, allow it for this terminal only, then
   activate the environment again:

   ```powershell
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   .\.venv\Scripts\Activate.ps1
   ```

   Migrations create the tables and seed the eight trek itineraries.

5. In a separate PowerShell terminal start the frontend:

   ```powershell
   Set-Location "C:\Users\ASUS\Desktop\explore nepal\frontend"
   npm run dev
   ```

   Open the Vite URL printed in the terminal. Development frontend requests
   use `http://localhost:8000/api` by default. Check
   `http://localhost:8000/api/health/`; it should return `{"status":"ok"}`.
   Manage treks and requests at `http://localhost:8000/admin/`.

If you already have a MySQL account with permission to create databases, you
can create the database and application user using that account in Workbench.
Do not use the MySQL root account as the Django application's `DB_USER`.

## API

All endpoints are under `/api/`. JSON validation failures return HTTP 400 with
field-specific messages.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health/` | Database readiness (`200` healthy, `503` unavailable) |
| GET | `/treks/` | Paginated active trek catalog |
| GET | `/treks/{slug}/` | Active trek detail |
| POST | `/bookings/` | Save a trek booking request |
| POST | `/contact-messages/` | Save a contact request |
| POST | `/newsletter-subscriptions/` | Subscribe or reactivate an email address |
| GET | `/auth/csrf/` | Issue a browser CSRF token |
| POST | `/auth/register/` | Create and sign in a customer account |
| POST | `/auth/login/` | Sign in by email and password |
| GET | `/auth/me/` | Return the current session profile |
| POST | `/auth/logout/` | End the current session |
| GET | `/my-bookings/` | List the signed-in customer's own requests |
| `/staff/.../` | GET/PATCH | Staff-only booking, contact, newsletter, and trek management |

Booking creation requires a signed-in customer session. Contact messages and
newsletter sign-ups remain available to visitors. Staff management in the
React app is at `/dashboard`; the backend also retains Django Admin at `/admin/`.
Create staff access with `python manage.py createsuperuser` and provide an email
address, since the frontend staff sign-in uses email and password.

Catalog query parameters: `q` searches the trek name, region, location, and
description; `region` matches a location; `difficulty` accepts `Easy`,
`Moderate`, or `Challenging`; and `ordering` accepts `price`, `-price`, `days`,
`-days`, `name`, or `-name`. Results use page-number pagination (`count`,
`next`, `previous`, `results`).

Example booking body:

```json
{
  "trek": "everest-base-camp",
  "first_name": "Ari",
  "last_name": "Traveler",
  "email": "ari@example.com",
  "phone": "+1 555 123 4567",
  "preferred_start_date": "2027-03-15",
  "travelers": 2,
  "notes": "Vegetarian meals, please."
}
```

Contact body fields: `name`, `email`, `message`, and optional `interest` (trek
slug or `null`). Newsletter body: `{"email":"ari@example.com"}`.

## Frontend connection

The React app reads the catalog and submits forms through the API. During Vite
development it expects Django at `http://localhost:8000/api`; production builds
default to the same-origin `/api` path. Set `VITE_API_BASE_URL` in the frontend
build environment to the deployed API base URL, such as
`https://api.example.com/api`, when the API is hosted separately. Configure the
web server to proxy `/api` to Django when using the same-origin default.

## Production deployment

- Use a managed MySQL 8 database and set `DB_ENGINE=mysql`, `DB_NAME`, `DB_USER`,
  `DB_PASSWORD`, `DB_HOST`, and `DB_PORT` as runtime secrets/configuration.
  Supply `DB_SSL_CA` when the database provider requires a CA bundle.
- Set a generated `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False`,
  `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, and
  `CSRF_TRUSTED_ORIGINS`. Never deploy `.env` or use the local example values.
- Serve behind an HTTPS-terminating trusted proxy. `SECURE_SSL_REDIRECT` and
  HSTS default on outside debug mode; review proxy/header and HSTS settings for
  the target platform before enabling them on a new domain. Enable
  `SECURE_HSTS_INCLUDE_SUBDOMAINS` and `SECURE_HSTS_PRELOAD` only after verifying
  every subdomain supports HTTPS and reviewing preload-list requirements.
- Run `python manage.py migrate --noinput` as a one-off release step and serve
  the WSGI application with a production server appropriate to the target
  platform. Django `runserver` is for development only.
- Create an admin account through a secure release/management process. Use a
  shared cache or edge/WAF rate limiting when scaling beyond one API process;
  Django's default anonymous throttle cache is process-local.
- Booking and contact requests are stored in admin; this backend does not send
  notification emails. The configured SMTP settings are available for a future
  notification workflow.
- Run `python manage.py check --deploy` against production environment values
  before release. Django will warn if the optional HSTS subdomain/preload
  settings are disabled; review and explicitly accept or resolve those warnings.
  Back up the database and establish monitoring and retention policies for
  contact and booking personal data.

## Validation

```powershell
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py test
```

The test suite uses Django's isolated SQLite test database and does not require
a running MySQL server. The MySQL driver is installed for deployment/runtime.
