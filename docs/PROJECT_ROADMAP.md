# Helpdesk Ticketing System - Project Roadmap

## Overview

Internal helpdesk ticketing system built with Laravel (backend) + React (frontend), containerized with Docker for production deployment.

---

## Phase 1: Permission System Redesign (HIGH PRIORITY)

### Problem Statement
- Role & permission are hardcoded via seeder and string comparisons (`$user->role->slug === 'admin'`)
- No UI for admin to manage roles and permissions
- Technician and Employee see empty sidebars (permission check bug)
- Support and Technician roles have overlapping responsibilities

### 1.1 Database Migration
- [x] `permissions` table (key, module, action, description)
- [x] `role_permission` pivot table (role_id, permission_id)
- [ ] Add `guard_name` column to roles for future multi-guard support

### 1.2 Permission Seeder
Create comprehensive permission matrix:

| Module | Permissions |
|--------|-------------|
| Dashboard | `dashboard.view` |
| Tickets | `tickets.view`, `tickets.view.all`, `tickets.create`, `tickets.edit`, `tickets.delete`, `tickets.assign`, `tickets.change.status`, `tickets.change.priority`, `tickets.update.deadline`, `tickets.resolve`, `tickets.close` |
| Users | `users.view`, `users.create`, `users.edit`, `users.delete` |
| Categories | `categories.view`, `categories.create`, `categories.edit`, `categories.delete` |
| Departments | `departments.view`, `departments.create`, `departments.edit`, `departments.delete` |
| Roles & Permissions | `roles.view`, `roles.create`, `roles.edit`, `roles.delete`, `roles.assign.permission` |
| Reports | `reports.view` |
| Work Logs | `worklogs.view`, `worklogs.create`, `worklogs.edit`, `worklogs.delete` |

### 1.3 Role Definitions (Refined)

| Role | Slug | Description | Scope |
|------|------|-------------|-------|
| Admin | `admin` | Full system access | All |
| Support | `support` | First-line ticket handling, triage, assignment | All tickets |
| Technician | `technician` | Technical resolution of assigned tickets | Assigned tickets only |
| Manager | `manager` | Department-level oversight, team performance | Own department |
| Employee | `employee` | End user, create and track own tickets | Own tickets only |

### 1.4 Backend Changes
- [ ] Create `Permission` model
- [ ] Create `RolePermission` pivot model
- [ ] Update `User` model with:
  - `permissions()` relationship via role
  - `hasPermissionTo()` method
  - `hasAnyPermission()` method
  - Deprecate `isAdmin()`, `isSupport()`, etc. in favor of permission checks
- [ ] Create `PermissionPolicy` for Gate authorization
- [ ] Update all existing Policies to use permission checks instead of role slug checks
- [ ] Create middleware `CheckPermission` for route protection
- [ ] Update `AuthServiceProvider` to register permissions with Gate

### 1.5 Frontend Changes
- [ ] Create Roles List page (like Departments)
- [ ] Create Role Edit page with permission matrix (checkbox grid: modules × actions)
- [ ] Create Permissions List page (read-only display)
- [ ] Update sidebar to fetch and render menu items dynamically based on user permissions
- [ ] Fix Technician/Employee sidebar to show appropriate menu items

### 1.6 Default Role-Permission Mapping

| Permission | Admin | Support | Technician | Manager | Employee |
|------------|:-----:|:-------:|:----------:|:-------:|:--------:|
| dashboard.view | ✓ | ✓ | ✓ | ✓ | ✓ |
| tickets.view | ✓ | ✓ | ✓ | ✓ | ✓ |
| tickets.view.all | ✓ | ✓ | - | ✓ | - |
| tickets.create | ✓ | ✓ | - | - | ✓ |
| tickets.edit | ✓ | ✓ | ✓ | - | - |
| tickets.delete | ✓ | - | - | - | - |
| tickets.assign | ✓ | ✓ | - | - | - |
| tickets.change.status | ✓ | ✓ | ✓ | - | - |
| tickets.change.priority | ✓ | ✓ | - | - | - |
| tickets.update.deadline | ✓ | ✓ | - | - | - |
| tickets.resolve | ✓ | ✓ | ✓ | - | - |
| tickets.close | ✓ | ✓ | - | - | ✓ |
| users.view | ✓ | ✓ | - | ✓ | - |
| users.create | ✓ | - | - | - | - |
| users.edit | ✓ | - | - | - | - |
| users.delete | ✓ | - | - | - | - |
| categories.* | ✓ | - | - | - | - |
| departments.* | ✓ | - | - | - | - |
| roles.* | ✓ | - | - | - | - |
| worklogs.* | ✓ | ✓ | ✓ | - | - |

---

## Phase 2: UI/UX Improvements

### 2.1 Quick Actions Redesign (DONE)
- Segmented control for status
- Dropdown for assignment
- Semantic priority buttons
- Consolidated deadline inputs with inline clear buttons
- Single "Save Changes" button with unsaved changes indicator
- Navy branded save button

### 2.2 Dashboard Fixes
- [ ] Fix empty statistics ("—") for Admin and Employee roles
- [ ] Add trend indicators for Manager dashboard
- [ ] Add department filter for Manager role

### 2.3 Ticket List Improvements
- [ ] Add bulk actions (bulk status change, bulk assign)
- [ ] Add column customization (show/hide columns)
- [ ] Add saved filters/views
- [ ] Add keyboard shortcuts for common actions

### 2.4 Ticket Detail Improvements
- [ ] Add ticket requester info card
- [ ] Add time tracking (start/stop timer for work logs)
- [ ] Add internal note highlighting
- [ ] Add "Add to Watchlist" functionality
- [ ] Add ticket merge/split capability

### 2.5 Responsive Design
- [ ] Improve mobile layout for ticket list
- [ ] Improve mobile layout for ticket detail
- [ ] Add slide-out panel for quick actions on mobile
- [ ] Improve notification dropdown on mobile

---

## Phase 3: Reporting & Analytics

### 3.1 Report Types
- [ ] Ticket volume by period (daily/weekly/monthly)
- [ ] Average resolution time by priority
- [ ] Technician performance (tickets resolved, avg time)
- [ ] Department ticket distribution
- [ ] SLA compliance report
- [ ] Category breakdown report

### 3.2 Report Features
- [ ] Date range picker
- [ ] Export to CSV/PDF
- [ ] Scheduled email reports
- [ ] Dashboard widgets for reports

### 3.3 Business Intelligence
- [ ] Trend analysis (this month vs last month)
- [ ] Predictive workload estimation
- [ ] Peak hour analysis for staffing

---

## Phase 4: Notification & Communication

### 4.1 Notification Improvements
- [ ] Email notifications for ticket events (new, assigned, status change, resolved, closed)
- [ ] Configurable notification preferences per user
- [ ] Email templates customization
- [ ] Slack/Teams integration (optional)
- [ ] In-app notification sound settings

### 4.2 Escalation Rules
- [ ] Auto-escalate overdue tickets
- [ ] Auto-assign based on category/department rules
- [ ] Business hours vs after-hours handling

### 4.3 Customer Portal (Future)
- [ ] Separate portal for employees to track tickets
- [ ] Satisfaction survey after resolution
- [ ] Knowledge base integration

---

## Phase 5: SLA & Workflow Automation

### 5.1 SLA Configuration UI
- [ ] Create SLA Configuration CRUD page
- [ ] Map SLA to category or department
- [ ] Configure response time and resolution time per SLA
- [ ] Business hours configuration
- [ ] Holiday calendar

### 5.2 Workflow Automation
- [ ] Custom workflow states per category
- [ ] Auto-assignment rules based on:
  - Category
  - Department
  - Priority
  - Current workload
- [ ] Ticket merging rules
- [ ] Auto-close after X days of no activity

### 5.3 SLAPolicy Model
```php
// Example structure
Slapolicy:
  - name
  - priority (LOW, MEDIUM, HIGH, CRITICAL)
  - response_hours
  - resolution_hours
  - department_id (nullable, null = global)
  - category_id (nullable, null = global)
  - business_hours_only
```

---

## Phase 6: Audit & Compliance

### 6.1 Audit Log
- [ ] Track all data changes (create, update, delete)
- [ ] Store old/new values
- [ ] Filter by user, entity type, date range
- [ ] Export audit log
- [ ] UI for viewing audit history

### 6.2 Ticket History Enhancement
- [ ] Add more granular change tracking
- [ ] Show who made each change
- [ ] Add change reason/comment field

---

## Phase 7: Performance & Scalability

### 7.1 Database Optimization
- [ ] Add indexes on frequently queried columns
- [ ] Implement query caching for dashboard stats
- [ ] Consider partitioning for large history tables

### 7.2 Frontend Performance
- [ ] Virtual scrolling for large ticket lists
- [ ] Lazy load attachments
- [ ] Optimistic UI updates
- [ ] Service worker for offline support

### 7.3 Caching Strategy
- [ ] Cache user permissions (short TTL)
- [ ] Cache dashboard statistics
- [ ] Cache role-permission mappings

---

## Phase 8: Security Hardening

### 8.1 Authentication
- [ ] Add 2FA support
- [ ] Session management (force logout, session list)
- [ ] IP allowlist for admin access

### 8.2 API Security
- [ ] Rate limiting
- [ ] Request signing
- [ ] API key management for integrations

### 8.3 Data Protection
- [ ] Field-level encryption for sensitive data
- [ ] Data retention policies
- [ ] GDPR compliance (if applicable)

---

## Technical Debt

### Backend
- [ ] Refactor all `isAdmin()`, `isSupport()`, etc. to use permission checks
- [ ] Remove string-based role comparisons in policies
- [ ] Add database transactions for multi-model updates
- [ ] Implement proper exception handling
- [ ] Add OpenAPI documentation (Scribe)

### Frontend
- [ ] Extract reusable component library
- [ ] Add TypeScript (gradual migration)
- [ ] Add unit tests for hooks
- [ ] Add E2E tests (Playwright)
- [ ] Implement error boundary components

### Infrastructure
- [ ] Add health check endpoints
- [ ] Set up proper logging (ELK stack or similar)
- [ ] Add metrics collection (Prometheus)
- [ ] Set up CI/CD pipeline
- [ ] Add database backup strategy

---

## Nice to Have (Backlog)

- [ ] Dark mode
- [ ] Keyboard shortcuts
- [ ] Bulk import/export via CSV
- [ ] Webhook for external integrations
- [ ] Mobile app (React Native or PWA)
- [ ] AI-powered ticket categorization
- [ ] Sentiment analysis on ticket descriptions
- [ ] Time tracking with billing

---

## Migration Plan for Phase 1

### Step 1: Database Migration
1. Create `permissions` table migration
2. Create `role_permission` pivot table migration
3. Run migrations on dev environment

### Step 2: Backend Models
1. Create `Permission` model
2. Create `RolePermission` pivot model
3. Update `Role` model with `permissions()` relationship
4. Update `User` model with permission helpers

### Step 3: Seeder
1. Create `PermissionSeeder` with all permissions
2. Create `RolePermissionSeeder` with default mappings
3. Update `DatabaseSeeder` to run in correct order

### Step 4: Policy Refactor
1. Update `TicketPolicy` to use permissions
2. Update `UserPolicy` to use permissions
3. Update `DepartmentPolicy` to use permissions
4. Update `CategoryPolicy` to use permissions

### Step 5: Middleware
1. Create `CheckPermission` middleware
2. Register in kernel

### Step 6: Controller Updates
1. Update `TicketController` to use permissions
2. Update `UserController` to use permissions
3. Update `RoleController` to add CRUD

### Step 7: Frontend Roles UI
1. Create `RoleList` page
2. Create `RoleForm` page with permission matrix
3. Update sidebar navigation

### Step 8: Testing
1. Write feature tests for permission checks
2. Test all role types

### Step 9: Deploy to Production
1. Run migrations
2. Seed permissions
3. Verify role-permission assignments

---

## File Structure (Planned)

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/
│   │   │   ├── RoleController.php
│   │   │   ├── PermissionController.php
│   │   │   └── ReportController.php
│   │   ├── Middleware/
│   │   │   └── CheckPermission.php
│   │   └── Requests/
│   │       ├── StoreRoleRequest.php
│   │       └── UpdateRoleRequest.php
│   ├── Models/
│   │   ├── Permission.php
│   │   └── RolePermission.php
│   ├── Policies/
│   │   ├── PermissionPolicy.php
│   │   └── RolePolicy.php
│   └── Services/
│       └── PermissionService.php
├── database/
│   ├── migrations/
│   │   ├── 2026_01_01_000003_create_permissions_table.php
│   │   └── 2026_01_01_000004_create_role_permission_table.php
│   └── seeders/
│       ├── PermissionSeeder.php
│       └── RolePermissionSeeder.php
frontend/
├── src/
│   ├── pages/
│   │   ├── roles/
│   │   │   ├── RoleList.jsx
│   │   │   └── RoleForm.jsx
│   │   └── permissions/
│   │       └── PermissionList.jsx
│   └── hooks/
│       └── usePermissions.js
```

---

## Success Criteria

1. Admin can create/edit/delete roles and assign permissions via UI without code changes
2. Technician and Employee see appropriate menu items in sidebar
3. All permission checks go through `Permission` model/Gate, not string comparisons
4. Feature tests cover permission scenarios
5. No regression in existing functionality
