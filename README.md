# Internal Helpdesk & Ticketing System

Enterprise-grade internal ticketing system for engineering, equipment, mining support, and maintenance companies.

## Tech Stack

**Backend:** Laravel 13, PHP 8.3+, Laravel Sanctum, MySQL
**Frontend:** React 19, Vite, React Router, TanStack Query, Tailwind CSS

## Quick Start

### Prerequisites

- PHP 8.3+
- Composer
- Node.js 18+
- MySQL 8+ or Docker

### Backend Setup

```bash
cd backend

# Install dependencies
composer install

# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate

# Run migrations
php artisan migrate

# Seed database with sample data
php artisan db:seed

# Start development server
php artisan serve
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## Default Credentials

| Role    | Email                    | Password   |
|---------|--------------------------|------------|
| Admin   | admin@helpdesk.com      | password   |
| Support | support@helpdesk.com     | password   |
| Tech    | technician@helpdesk.com  | password   |
| Manager | manager@helpdesk.com     | password   |
| User    | user@helpdesk.com        | password   |

## Features

- **Role-Based Access Control** - Admin, Support, Technician, Manager, Employee roles
- **Ticket Management** - Create, view, assign, update status/priority
- **SLA Monitoring** - Automatic SLA calculation based on priority
- **Comments & Attachments** - Internal notes and file uploads
- **Work Logs** - Track troubleshooting time
- **Audit Trail** - Full history of all ticket changes
- **Dashboard** - Role-specific statistics and charts
- **Notifications** - In-app notification system

## Architecture

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/    # API Controllers
│   │   ├── Requests/            # Form Request validation
│   │   └── Resources/           # API Resource transformers
│   ├── Models/                  # Eloquent Models
│   ├── Policies/                # Authorization Policies
│   ├── Services/                # Business Logic Layer
│   └── Notifications/           # Database Notifications
├── database/
│   ├── migrations/             # Database Schema
│   └── seeders/                # Sample Data
├── routes/
│   └── api.php                 # API Routes
└── tests/
    └── Feature/                # Feature Tests

frontend/
├── src/
│   ├── components/             # React Components
│   ├── pages/                  # Page Components
│   ├── layouts/                # Layout Components
│   ├── hooks/                  # Custom React Hooks
│   ├── contexts/               # React Contexts
│   ├── services/               # API Service Layer
│   └── utils/                 # Helper Functions
```

## API Endpoints

### Authentication
```
POST   /api/auth/login          # Login
POST   /api/auth/logout         # Logout
GET    /api/auth/me             # Get current user
```

### Tickets
```
GET    /api/tickets             # List tickets (with filters)
POST   /api/tickets             # Create ticket
GET    /api/tickets/{id}        # Get ticket detail
PUT    /api/tickets/{id}/status # Update status
POST   /api/tickets/{id}/assign # Assign ticket
PUT    /api/tickets/{id}/priority # Update priority
DELETE /api/tickets/{id}        # Delete ticket
```

### Ticket Relations
```
GET    /api/tickets/{id}/comments     # List comments
POST   /api/tickets/{id}/comments     # Add comment
GET    /api/tickets/{id}/attachments  # List attachments
POST   /api/tickets/{id}/attachments  # Upload attachment
GET    /api/tickets/{id}/history      # Get audit history
GET    /api/tickets/{id}/work-logs   # List work logs
POST   /api/tickets/{id}/work-logs    # Add work log
```

### Master Data
```
GET    /api/users               # List users
POST   /api/users               # Create user
GET    /api/users/{id}          # Get user
PUT    /api/users/{id}         # Update user
DELETE /api/users/{id}          # Delete user
GET    /api/roles               # List roles
GET    /api/departments        # List departments
POST   /api/departments        # Create department
GET    /api/categories         # List categories
POST   /api/categories          # Create category
```

### Other
```
GET    /api/dashboard           # Dashboard statistics
GET    /api/notifications       # List notifications
PUT    /api/notifications/{id}/read  # Mark as read
```

## Ticket Lifecycle

```
OPEN → ASSIGNED → IN_PROGRESS → PENDING → RESOLVED → CLOSED
```

## SLA Configuration

| Priority | Response Time | Resolution Time |
|----------|--------------|-----------------|
| CRITICAL | 30 minutes  | 2 hours         |
| HIGH     | 2 hours      | 8 hours         |
| MEDIUM   | 4 hours      | 2 business days |
| LOW      | 1 business day | 3 business days |

## Running Tests

```bash
cd backend
php artisan test
```

## Environment Variables

Backend `.env`:
```
APP_NAME=Helpdesk
APP_ENV=local
APP_KEY=
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=helpdesk
DB_USERNAME=root
DB_PASSWORD=

SANCTUM_STATEFUL_DOMAINS=localhost:3000
SESSION_DRIVER=database
QUEUE_CONNECTION=database
```

Frontend `.env`:
```
VITE_API_URL=http://localhost:8000/api
```

## License

Internal use only.
