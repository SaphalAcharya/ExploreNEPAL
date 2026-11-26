# 🏔️ Explore Nepal – Trekking & Travel Platform

Explore Nepal is a full-stack trekking and travel platform designed to help travelers discover Nepal's beautiful destinations, explore trekking packages, and plan their Himalayan adventures.

The platform provides an interactive experience for exploring trekking destinations, viewing itineraries, saving favorite packages, and submitting booking requests.

## ✨ Features

### User Features
- Explore popular trekking destinations across Nepal.
- Browse trekking packages with prices and difficulty levels.
- View detailed trekking information and day-by-day itineraries.
- User registration and secure login.
- Save favorite trekking packages to a wishlist.
- Submit trekking booking requests.
- Manage booking requests through a user dashboard.
- Contact and inquiry forms.

### Admin Features
- Admin dashboard.
- Manage trekking destinations and packages.
- View and manage customer booking requests.
- Manage platform information.

### UI/UX Features
- Modern and responsive design.
- Mobile-friendly navigation.
- Beautiful Himalayan destination images.
- Search and filter functionality.
- Reusable React components.
- Interactive forms and notifications.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript | Application logic |
| Tailwind CSS | Styling and responsive design |
| React Router DOM | Frontend navigation |
| Lucide React | Icons |
| Python | Backend development |
| Django | Backend framework |
| Django REST Framework | API development |
| MySQL | Database |
| Git & GitHub | Version control |

## 📁 Project Structure

```text
explore-nepal/
│
├── backend/
│   ├── .env
│   ├── .gitignore
│   ├── manage.py
│   ├── requirements.txt
│   └── ...
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── data/
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Install the following before running the project:

- Python 3.11 or later
- Node.js and npm
- MySQL Server
- Git
- Visual Studio Code

### 1. Clone the Repository

Open PowerShell or the VS Code terminal:

```bash
git clone https://github.com/SaphalAcharya/ExploreNEPAL.git
```

Navigate to the project directory:

```bash
cd ExploreNEPAL
```

### 2. Backend Setup (Django)

Navigate to the backend folder:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate the environment on Windows:

```powershell
.\venv\Scripts\Activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

### 3. MySQL Database Configuration

Start your MySQL server using MySQL Workbench or XAMPP.

Create a database:

```sql
CREATE DATABASE explore_nepal;
```

Create a `.env` file inside the backend folder:

```env
DB_ENGINE=mysql
DB_NAME=explore_nepal
DB_USER=explore_nepal
DB_PASSWORD=your_mysql_password
DB_HOST=127.0.0.1
DB_PORT=3306

DJANGO_SECRET_KEY=your_generated_secret_key
```

Replace the database password and secret key with your actual values.

Generate a Django secret key using:

```powershell
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Copy the generated key into `DJANGO_SECRET_KEY`.

**Important:** Never upload your actual `.env` file or secret credentials to GitHub.

### 4. Run Database Migrations

Make sure you are inside the backend folder and your virtual environment is activated.

Run:

```bash
python manage.py makemigrations
python manage.py migrate
```

If the project includes a data migration for the trekking destinations, running migrations will also load the initial destination data.

Create an admin account:

```bash
python manage.py createsuperuser
```

Start the Django development server:

```bash
python manage.py runserver
```

Backend runs at:

http://127.0.0.1:8000/

API health check:

http://127.0.0.1:8000/api/health/

### 5. Frontend Setup (React)

Open another VS Code terminal.

Navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Frontend runs at:

http://localhost:5173/

## 🔗 Frontend and Backend Communication

The frontend is developed using React.js, while Django REST Framework handles backend APIs.

React communicates with Django through HTTP requests to retrieve and submit application data.

MySQL stores the application's persistent data, including user information, trekking packages, and booking requests.

Both servers should be running simultaneously during local development.

## 🔐 Environment Variables and Git Ignore

Sensitive configuration files must not be uploaded to GitHub.

The project uses `.gitignore` to exclude:

```gitignore
.env
.env.*
!.env.example
venv/
.venv/
__pycache__/
*.pyc
node_modules/
dist/
.vscode/
```

An `.env.example` file can be provided with placeholder configuration values for other developers.

## 🚀 Future Improvements

- Online payment integration.
- Google Maps integration for trekking routes.
- Email notifications for booking confirmations.
- Advanced destination recommendations.
- Weather information for trekking destinations.
- More travel guides and destination information.

## 👨‍💻 Developer

**Saphal Acharya**

- GitHub: [@SaphalAcharya](https://github.com/SaphalAcharya)
- Project: [Explore Nepal](https://github.com/SaphalAcharya/ExploreNEPAL)



**Explore Nepal – Find Your Higher Ground.** 🏔️
