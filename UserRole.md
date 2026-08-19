# User Role & Permission Mapping

## Roles Overview

| Role | Slug | Description |
|------|------|-------------|
| Admin | `admin` | System administrator with full access |
| Support | `support` | Helpdesk support staff |
| Technician | `technician` | Technical support staff |
| Manager | `manager` | Department manager |
| Employee | `employee` | Regular employee (end user) |

---

## Menu Access

| Menu | Admin | Support | Technician | Manager | Employee |
|------|:-----:|:-------:|:----------:|:-------:|:--------:|
| Dashboard | Yes | Yes | Yes | Yes | Yes |
| Tickets (List) | Yes | Yes | Yes | Yes | Yes |
| Create Ticket | Yes | Yes | Yes | Yes | Yes |
| View Ticket Detail | Yes | Yes | Yes | Yes | Yes |
| Users Management | Yes | Yes | No | Yes | No |
| Categories | Yes | No | No | No | No |
| Departments | Yes | No | No | No | No |
| My Profile | Yes | Yes | Yes | Yes | Yes |

---

## Ticket Actions

### View Any Ticket
| Role | Permission |
|------|------------|
| Admin | Yes |
| Support | Yes |
| Technician | Yes (only assigned tickets) |
| Manager | Yes |
| Employee | Yes (only own tickets) |

### View Ticket Detail
| Role | Condition |
|------|-----------|
| Admin | Always |
| Support | Always |
| Technician | Only if assigned to ticket |
| Manager | Always |
| Employee | Only if ticket requester |

### Create Ticket
| Role | Permission |
|------|------------|
| All | Yes |

### Update Ticket
| Role | Condition |
|------|-----------|
| Admin | Always |
| Support | Always |
| Technician | Only if assigned to ticket |
| Manager | No |
| Employee | No |

### Delete Ticket
| Role | Permission |
|------|------------|
| Admin | Yes |
| Support | No |
| Technician | No |
| Manager | No |
| Employee | No |

### Change Status
| Role | Condition |
|------|-----------|
| Admin | Always |
| Support | Always |
| Technician | Only if assigned to ticket |
| Manager | No |
| Employee | No |

### Assign Ticket
| Role | Permission |
|------|------------|
| Admin | Yes |
| Support | Yes |
| Technician | No |
| Manager | No |
| Employee | No |

### Change Priority
| Role | Permission |
|------|------------|
| Admin | Yes |
| Support | Yes |
| Technician | No |
| Manager | No |
| Employee | No |

### Update Deadline
| Role | Permission |
|------|------------|
| Admin | Yes |
| Support | Yes |
| Technician | No |
| Manager | No |
| Employee | No |

### Resolve Ticket
| Role | Condition |
|------|-----------|
| Admin | Always |
| Support | Always |
| Technician | Only if assigned to ticket |
| Manager | No |
| Employee | No |

### Close Ticket
| Role | Condition |
|------|-----------|
| Admin | Always |
| Support | Always |
| Technician | No |
| Manager | No |
| Employee | Only if requester AND ticket is RESOLVED |

### Add Comment
| Role | Condition |
|------|-----------|
| Admin | Always |
| Support | Always |
| Technician | Only if assigned to ticket |
| Manager | Always |
| Employee | Only if own ticket |

### Upload Attachment
| Role | Condition |
|------|-----------|
| Admin | Always |
| Support | Always |
| Technician | Only if assigned to ticket |
| Manager | Always |
| Employee | Only if own ticket |

---

## User Management Actions

### View User List
| Role | Permission |
|------|------------|
| Admin | Yes |
| Support | Yes |
| Technician | No |
| Manager | Yes |
| Employee | No |

### View User Profile
| Role | Condition |
|------|-----------|
| Admin | Any user |
| Support | Any user |
| Manager | Any user |
| Employee | Own profile only |

### Create User
| Role | Permission |
|------|------------|
| Admin | Yes |
| Support | No |
| Technician | No |
| Manager | No |
| Employee | No |

### Update User
| Role | Condition |
|------|-----------|
| Admin | Any user |
| Support | No |
| Manager | No |
| Technician | No |
| Employee | Own profile only |

### Delete User
| Role | Permission |
|------|------------|
| Admin | Yes |
| Support | No |
| Technician | No |
| Manager | No |
| Employee | No |

---

## Department & Category Management

| Action | Admin | Support | Technician | Manager | Employee |
|--------|:-----:|:-------:|:----------:|:-------:|:--------:|
| View Departments | Yes | No | No | No | No |
| Manage Departments | Yes | No | No | No | No |
| View Categories | Yes | No | No | No | No |
| Manage Categories | Yes | No | No | No | No |

---

## Dashboard Views

| Role | Dashboard Type |
|------|----------------|
| Admin | Support Dashboard (full stats, all tickets) |
| Support | Support Dashboard (full stats, all tickets) |
| Technician | Support Dashboard (assigned tickets focus) |
| Manager | Manager Dashboard (team stats, department focus) |
| Employee | Employee Dashboard (own tickets only) |

---

## Quick Actions (Ticket Detail Page)

| Action | Admin | Support | Technician | Manager | Employee |
|--------|:-----:|:-------:|:----------:|:-------:|:--------:|
| Change Status | Yes | Yes | Yes (assigned) | No | No |
| Assign Ticket | Yes | Yes | No | No | No |
| Change Priority | Yes | Yes | No | No | No |
| Set Response Deadline | Yes | Yes | No | No | No |
| Set Resolution Deadline | Yes | Yes | No | No | No |
| Delete Ticket | Yes | No | No | No | No |

---

## Default Seed Users

| Name | Email | Role | Department |
|------|-------|------|-----------|
| Admin User | admin@helpdesk.com | Admin | IT |
| Support One | support1@helpdesk.com | Support | IT |
| Support Two | support2@helpdesk.com | Support | IT |
| Tech One | tech1@helpdesk.com | Technician | IT |
| Tech Two | tech2@helpdesk.com | Technician | Engineering |
| Tech Three | tech3@helpdesk.com | Technician | Maintenance |
| IT Manager | manager_it@helpdesk.com | Manager | IT |
| Engineering Manager | manager_eng@helpdesk.com | Manager | Engineering |
| Employee One | employee1@helpdesk.com | Employee | Business Development |
| Employee Two | employee2@helpdesk.com | Employee | Finance |
| Employee Three | employee3@helpdesk.com | Employee | HR |
| Employee Four | employee4@helpdesk.com | Employee | Operations |
| Employee Five | employee5@helpdesk.com | Employee | Maintenance |

**Default Password:** `password` (for all seed users)

---

## Implementation Files

- **Policies:** `backend/app/Policies/TicketPolicy.php`, `backend/app/Policies/UserPolicy.php`, `backend/app/Policies/DepartmentPolicy.php`, `backend/app/Policies/CategoryPolicy.php`
- **Models:** `backend/app/Models/User.php` (isAdmin, isSupport, isTechnician, isManager, isEmployee methods)
- **Seeders:** `backend/database/seeders/RoleSeeder.php`, `backend/database/seeders/UserSeeder.php`
- **Frontend Navigation:** `frontend/src/layouts/MainLayout.jsx` (NAV_ITEMS.roles array)
