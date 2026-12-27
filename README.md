# WarrantyVault

WarrantyVault is a full-stack web application for centralizing purchased product details, purchase invoices, warranty certificates, expiry reminders, service/repair history, ownership cost analysis, and downloadable Claim Pack PDFs.

---

## Features

- **User Authentication & Authorization**: Session-based registration, login, logout, password hashing, and strict per-user data isolation.
- **Product Management & Search**: Add, view, edit, archive/restore products with brand, model, category, serial number, purchase date, price (`Rs.`), and seller. Search by name/brand/model and filter by category, warranty status, or archive status.
- **Warranty Tracking & Expiry Monitoring**: Attach multiple warranties per product with automatic `Active`, `Expiring Soon` (≤ 30 days), and `Expired` status plus days remaining.
- **Document Storage & In-Page Preview**: Upload and download purchase invoices, warranty certificates, and service receipts (`PDF`, `JPG`, `PNG`, `WEBP` up to 5 MB) with instant in-page modal preview.
- **Service & Repair History**: Log maintenance/repairs with provider, date, issue, resolution, cost, optional receipt attachment, and automatic per-product ownership cost summary.
- **Dashboard & Expiry Reminders**: Overview KPIs, upcoming expiries, recently repaired items, and dedicated **Due This Week** (0–7 days) and **Overdue** reminder lists.
- **Cost Analysis & Claim Pack PDF**: Purchase spending breakdown by category, repair-cost vs. purchase-price comparison, and one-click downloadable Claim Pack PDF per product.
- **Administrator Console**: Manage product categories (create, edit, activate/deactivate), activate/deactivate user accounts, and view anonymized application usage metrics (privacy boundary enforced—admins cannot access users' uploaded documents).

---

## Tech Stack

- **Frontend**: React 19, Vite, Lucide Icons (`lucide-react`), CSS3
- **Backend**: PHP 8+ (custom MVC/Service architecture, PDO, native zero-dependency PDF 1.4 generator)
- **Database**: MySQL 8.0+

---

## Project Structure

```text
WarrantyVault/
├── backend/
│   ├── app/
│   │   ├── Controllers/      # HTTP request handlers
│   │   ├── Core/             # Database, Env, Request, Response, Router, Session, Validator
│   │   ├── Middleware/       # Auth, Admin, and CORS middleware
│   │   ├── Models/           # PDO data access layer
│   │   └── Services/         # Business logic, PDF builder, file storage, calculators
│   ├── database/
│   │   ├── migrations/       # SQL schema (001_initial_schema.sql)
│   │   └── seeds/            # Default categories, admin & demo seeders
│   ├── public/               # API entry point (index.php)
│   ├── routes/               # API route definitions (api.php)
│   ├── storage/              # Local file uploads & logs
│   └── tests/                # PHP unit tests
└── frontend/
    ├── src/
    │   ├── api/              # Fetch API modules
    │   ├── components/       # AppLayout, Sidebar, Topbar, reusable UI components & modals
    │   ├── context/          # AuthContext & useAuth hook
    │   ├── pages/            # Dashboard, Products, ProductDetail, Reminders, CostAnalysis, Admin
    │   └── utils/            # Currency (Rs.), date, and status formatters
    └── vite.config.js        # Proxies /api/* to http://127.0.0.1:8000
```

---

## Prerequisites

Make sure the following are installed on your machine:

- **PHP 8.1+** (e.g. via [XAMPP](https://www.apachefriends.org/) with `pdo_mysql` and `fileinfo` extensions enabled)
- **MySQL 8.0+** (standalone MySQL Server or XAMPP MySQL)
- **Node.js 18+** and **npm**

---

## Local Setup Guide

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd WarrantyVault
```

### 2. Configure Backend Environment

Copy `backend/.env.example` to `backend/.env` and set your MySQL credentials:

```env
APP_NAME=WarrantyVault
APP_ENV=development
APP_DEBUG=true

DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=warrantyvault
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
```

### 3. Create Database & Import Schema

**Option A — Using MySQL CLI:**

```bash
mysql -u root -p < backend/database/migrations/001_initial_schema.sql
```

**Option B — Using phpMyAdmin:**

1. Start Apache in XAMPP Control Panel and open `http://localhost/phpmyadmin`.
2. Click **Import**, select `backend/database/migrations/001_initial_schema.sql`, and run it.

### 4. Seed Default Data (Categories, Admin, and Optional Demo Data)

Run the base seeder to create the 4 predefined categories (`Electronics`, `Home Appliances`, `Furniture`, `Other`) and the default admin account:

```bash
php backend/database/seeds/seed_base.php
```

*(On Windows with XAMPP, replace `php` with `C:\xampp\php\php.exe` if PHP is not in your `PATH`.)*

Optional — seed a demo user with active, expiring-within-7-days, expired, and recently repaired sample products:

```bash
php backend/database/seeds/seed_demo.php
```

### 5. Install Frontend Dependencies

Installs React, Vite, and `lucide-react` icons defined in `frontend/package.json`:

```bash
cd frontend
npm install
cd ..
```

---

## Running the Application

Open **two terminals** from the project root:

**Terminal 1 — Start PHP Backend (`http://127.0.0.1:8000`):**

```bash
php -S 127.0.0.1:8000 -t backend/public backend/public/index.php
```

*(Windows XAMPP: `C:\xampp\php\php.exe -S 127.0.0.1:8000 -t backend/public backend/public/index.php`)*

**Terminal 2 — Start React Frontend (`http://localhost:5173`):**

```bash
cd frontend
npm run dev
```

Open **`http://localhost:5173/`** in your browser.

> **Note**: Vite automatically proxies `/api/*` requests to `http://127.0.0.1:8000` so session cookies stay same-origin during local development.

---

## Seeded Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Administrator | `admin@warrantyvault.local` | `Admin@123` |
| Demo User *(if `seed_demo.php` run)* | `demo@warrantyvault.local` | `Demo@123` |

You can also register any new user account directly from the **Create Account** screen.

---

## Running Tests & Quality Checks

### Backend Unit Tests

```bash
php backend/tests/WarrantyStatusResolverTest.php
php backend/tests/DocumentPolicyTest.php
php backend/tests/OwnershipCostCalculatorTest.php
php backend/tests/ExpiryReminderClassifierTest.php
php backend/tests/CostAnalysisCalculatorTest.php
php backend/tests/SimplePdfBuilderTest.php
```

### Frontend Build & Lint

```bash
cd frontend
npm run lint
npm run build
```

---

## Key API Endpoints

| Area | Endpoints |
| :--- | :--- |
| **Health** | `GET /api/health` |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| **Categories** | `GET /api/categories` |
| **Products** | `GET /api/products`, `GET /api/products/{id}`, `POST /api/products`, `PUT /api/products/{id}`, `PATCH /api/products/{id}/archive` |
| **Warranties** | `GET /api/products/{productId}/warranties`, `POST /api/products/{productId}/warranties`, `PUT /api/warranties/{id}`, `DELETE /api/warranties/{id}` |
| **Documents** | `GET /api/products/{productId}/documents`, `POST /api/products/{productId}/documents`, `GET /api/documents/{id}/file`, `DELETE /api/documents/{id}` |
| **Service History** | `GET /api/products/{productId}/service-records`, `POST /api/products/{productId}/service-records`, `PUT /api/service-records/{id}`, `DELETE /api/service-records/{id}` |
| **Dashboard & Reminders** | `GET /api/dashboard`, `GET /api/reminders` |
| **Reports & Claim Pack** | `GET /api/reports/cost-analysis`, `GET /api/products/{productId}/claim-pack` |
| **Admin** | `GET /api/admin/summary`, `GET /api/admin/users`, `PATCH /api/admin/users/{id}/status`, `GET /api/admin/categories`, `POST /api/admin/categories`, `PUT /api/admin/categories/{id}`, `PATCH /api/admin/categories/{id}/status` |
