# Aurelia Bistro & Kitchen — Restaurant ERP (Phase 1)

A production-oriented **Single-Branch Restaurant Website & ERP Management System** built with **Laravel 13**, **Laravel Sanctum**, **MySQL**, and **React 19 + Vite + Bootstrap 5**.

## Phase 1 Scope (Completed)

1. **Super Admin Panel (`/admin/*`)** — Dark & Gold executive identity:
   - Executive KPI Dashboard, 7-day Revenue vs Expenses & Order Mix charts (Chart.js), Top-Selling dishes, Recent Orders & Transactions.
   - User Management (CRUD, role assignment, status control, password reset).
   - Role & Permission Management (6 system roles, granular module permissions).
   - Restaurant & System Settings (branding, logo upload, tax/GST, currency, invoice/order prefixes).
   - Enterprise Reports & Analytics (date filtering + CSV export) and Immutable Audit Logs.
2. **Restaurant Manager Panel (`/manager/*`)** — Light/Dark Emerald & Slate operations identity:
   - Operations Dashboard with floor, kitchen, inventory, and sales telemetry.
   - Menu & Category Management (items, images, dietary tags, variations, add-ons).
   - Tables & Reservations (floor grid status overview + reservation scheduling).
   - Order Management (filters, order detail modal, cancellation with reason).
   - Inventory & Recipe Costing (stock in/out/waste/adjustment, low-stock alerts, stock history, recipe ingredient auto-deduction).
   - Suppliers & Purchase Orders (vendor management, PO creation, stock receiving).
   - Employee & Attendance Management (staff profiles, daily check-in/status, monthly attendance summary).
   - Financial Overview & Expenses (daily/monthly sales, tax-adjusted net sales, operating profit, expense tracking).
3. **POS / Cashier Panel (`/pos/*`)** — High-speed split-screen POS workspace:
   - Category pills, instant search (`/` shortcut), product cards with variation/add-on selector.
   - Order types: Dine-In (table assignment), Takeaway, and Delivery foundation.
   - Customer quick-select & quick-add, discounts (% or fixed), automatic tax calculation.
   - Multi-method payments (Cash, UPI, Card, Other) with partial payment support.
   - Print-friendly Restaurant Receipt / Invoice (`window.print()`) & Order History.
4. **Kitchen / Chef Panel (`/kitchen/*`)** — Dedicated Dark Kitchen Display System (KDS):
   - Auto-syncing queue (10s polling + manual refresh) with status filters.
   - Color-coded order cards, priority badges, item-level ready toggles, and backend-enforced status transitions (`pending -> accepted -> preparing -> ready -> completed`).

> **Phase 2 Readiness**: System roles (`customer`, `delivery_partner`), `customers`, `order_source`, `delivery_address`, `delivery_fee`, and `delivery_notes` are prepared in the database and API architecture without building Phase 2 UIs.

---

## Tech Stack

- **Backend**: Laravel 13, PHP 8.5, Laravel Sanctum 4, Eloquent ORM, MySQL / MariaDB.
- **Frontend**: React, Vite, JavaScript, Bootstrap 5, React Router, Axios, Lucide React, Chart.js.

## Local Setup

### 1. Backend (Laravel)
```bash
composer install
cp .env.example .env
php artisan key:generate
# Configure MySQL credentials in .env (DB_DATABASE=restaurant_erp_phase1)
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` (Vite proxies `/api` and `/storage` to `http://127.0.0.1:8000`).

## Default Staff Credentials (Seeded)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Super Admin** | `admin@aureliaerp.com` | `Password@123` |
| **Restaurant Manager** | `manager@aureliaerp.com` | `Password@123` |
| **POS / Cashier** | `cashier@aureliaerp.com` | `Password@123` |
| **Kitchen / Chef** | `chef@aureliaerp.com` | `Password@123` |

## Testing

```bash
php artisan test
cd frontend && npm run build
```
