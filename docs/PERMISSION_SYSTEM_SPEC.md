# Permission System Redesign - Technical Specification

## Status: PLANNED (Not Implemented)

---

## 1. Database Schema

### 1.1 Permissions Table

```sql
CREATE TABLE permissions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `key` VARCHAR(100) NOT NULL UNIQUE,
    module VARCHAR(50) NOT NULL,
    action VARCHAR(50) NOT NULL,
    description VARCHAR(255) NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    INDEX idx_module_action (module, action)
);
```

**Example Records:**
| key | module | action | description |
|-----|--------|--------|-------------|
| dashboard.view | dashboard | view | View dashboard |
| tickets.view | tickets | view | View own tickets |
| tickets.view_all | tickets | view_all | View all tickets |
| tickets.create | tickets | create | Create new tickets |
| tickets.edit | tickets | edit | Edit ticket details |
| tickets.delete | tickets | delete | Delete tickets |
| tickets.assign | tickets | assign | Assign tickets to users |
| tickets.change_status | tickets | change_status | Change ticket status |
| tickets.change_priority | tickets | change_priority | Change ticket priority |
| tickets.update_deadline | tickets | update_deadline | Update ticket deadlines |
| tickets.resolve | tickets | resolve | Mark ticket as resolved |
| tickets.close | tickets | close | Close a ticket |
| users.view | users | view | View user list |
| users.create | users | create | Create new users |
| users.edit | users | edit | Edit user details |
| users.delete | users | delete | Delete users |
| categories.view | categories | view | View categories |
| categories.create | categories | create | Create categories |
| categories.edit | categories | edit | Edit categories |
| categories.delete | categories | delete | Delete categories |
| departments.view | departments | view | View departments |
| departments.create | departments | create | Create departments |
| departments.edit | departments | edit | Edit departments |
| departments.delete | departments | delete | Delete departments |
| roles.view | roles | view | View roles |
| roles.create | roles | create | Create new roles |
| roles.edit | roles | edit | Edit role details |
| roles.delete | roles | delete | Delete roles |
| roles.assign_permission | roles | assign_permission | Assign permissions to roles |
| worklogs.view | worklogs | view | View work logs |
| worklogs.create | worklogs | create | Create work logs |
| worklogs.edit | worklogs | edit | Edit work logs |
| worklogs.delete | worklogs | delete | Delete work logs |

### 1.2 Role-Permission Pivot Table

```sql
CREATE TABLE role_permission (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    role_id BIGINT UNSIGNED NOT NULL,
    permission_id BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE,
    UNIQUE KEY unique_role_permission (role_id, permission_id)
);
```

---

## 2. Models

### 2.1 Permission Model

```php
class Permission extends Model
{
    protected $fillable = ['key', 'module', 'action', 'description'];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relationships
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'role_permission')
            ->withTimestamps();
    }

    // Scopes
    public function scopeForModule($query, string $module)
    {
        return $query->where('module', $module);
    }

    // Accessors
    public function getDisplayKeyAttribute(): string
    {
        return ucfirst($this->module) . ' > ' . ucfirst($this->action);
    }
}
```

### 2.2 Role Model Updates

```php
// Add to existing Role model

public function permissions(): BelongsToMany
{
    return $this->belongsToMany(Permission::class, 'role_permission')
        ->withTimestamps();
}

public function hasPermissionTo(string $key): bool
{
    return $this->permissions()->where('key', $key)->exists();
}

public function hasAnyPermissionTo(array $keys): bool
{
    return $this->permissions()->whereIn('key', $keys)->exists();
}
```

### 2.3 User Model Updates

```php
// Add to existing User model

public function permissions(): BelongsToMany
{
    return $this->role->permissions();
}

public function hasPermissionTo(string $key): bool
{
    return $this->role->hasPermissionTo($key);
}

public function hasAnyPermissionTo(array $keys): bool
{
    return $this->role->hasAnyPermissionTo($keys);
}

public function canAny(array $permissions): bool
{
    foreach ($permissions as $permission) {
        if ($this->hasPermissionTo($permission)) {
            return true;
        }
    }
    return false;
}

// Legacy helpers (mark as deprecated)
public function isAdmin(): bool { return $this->hasPermissionTo('tickets.delete'); }
public function isSupport(): bool { return $this->hasPermissionTo('tickets.assign'); }
public function isTechnician(): bool { return $this->hasPermissionTo('tickets.edit'); }
public function isManager(): bool { return $this->hasPermissionTo('users.view'); }
public function isEmployee(): bool { return $this->hasPermissionTo('tickets.create'); }
```

---

## 3. Middleware

### 3.1 CheckPermission Middleware

```php
class CheckPermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        if (!$request->user() || !$request->user()->hasPermissionTo($permission)) {
            if ($request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'You do not have permission to perform this action.',
                ], 403);
            }
            abort(403);
        }

        return $next($request);
    }
}
```

**Usage in routes:**
```php
Route::middleware(['auth:sanctum', 'permission:tickets.create'])->group(function () {
    Route::post('/tickets', [TicketController::class, 'store']);
});
```

### 3.2 CheckRole Middleware (for backward compatibility)

```php
class CheckRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        if (!$request->user() || !in_array($request->user()->role->slug, $roles)) {
            abort(403);
        }
        return $next($request);
    }
}
```

---

## 4. Gate Registration (AuthServiceProvider)

```php
class AuthServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        // Register model policies
        Gate::policy(Permission::class, PermissionPolicy::class);
        Gate::policy(Role::class, RolePolicy::class);

        // Register permissions as abilities
        $permissions = Permission::all();
        foreach ($permissions as $permission) {
            Gate::define($permission->key, function (User $user) use ($permission) {
                return $user->hasPermissionTo($permission->key);
            });
        }
    }
}
```

---

## 5. Policies

### 5.1 TicketPolicy (Refactored)

```php
class TicketPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('tickets.view');
    }

    public function view(User $user, Ticket $ticket): bool
    {
        if ($user->hasPermissionTo('tickets.view_all')) {
            return true;
        }

        if ($user->hasPermissionTo('tickets.edit') && $ticket->assigned_to === $user->id) {
            return true;
        }

        return $ticket->requester_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('tickets.create');
    }

    public function update(User $user, Ticket $ticket): bool
    {
        if ($user->hasPermissionTo('tickets.edit')) {
            return true;
        }

        return $user->hasPermissionTo('tickets.edit_own')
            && $ticket->assigned_to === $user->id;
    }

    public function delete(User $user, Ticket $ticket): bool
    {
        return $user->hasPermissionTo('tickets.delete');
    }

    public function assign(User $user, Ticket $ticket): bool
    {
        return $user->hasPermissionTo('tickets.assign');
    }

    public function changeStatus(User $user, Ticket $ticket): bool
    {
        if ($user->hasPermissionTo('tickets.change_status')) {
            return true;
        }

        return $user->hasPermissionTo('tickets.change_status_own')
            && $ticket->assigned_to === $user->id;
    }

    public function resolve(User $user, Ticket $ticket): bool
    {
        return $user->hasPermissionTo('tickets.resolve')
            || ($user->hasPermissionTo('tickets.resolve_own') && $ticket->assigned_to === $user->id);
    }

    public function close(User $user, Ticket $ticket): bool
    {
        if ($user->hasPermissionTo('tickets.close')) {
            return true;
        }

        return $user->hasPermissionTo('tickets.close_own')
            && $ticket->requester_id === $user->id
            && $ticket->status === 'RESOLVED';
    }
}
```

### 5.2 RolePolicy

```php
class RolePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('roles.view');
    }

    public function view(User $user, Role $role): bool
    {
        return $user->hasPermissionTo('roles.view');
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('roles.create');
    }

    public function update(User $user, Role $role): bool
    {
        if ($user->hasPermissionTo('roles.edit')) {
            return true;
        }

        return false;
    }

    public function delete(User $user, Role $role): bool
    {
        // Cannot delete system roles
        if (in_array($role->slug, ['admin', 'employee'])) {
            return false;
        }

        return $user->hasPermissionTo('roles.delete');
    }

    public function assignPermission(User $user, Role $role): bool
    {
        return $user->hasPermissionTo('roles.assign_permission');
    }
}
```

---

## 6. API Endpoints

### 6.1 Role Controller

| Method | URI | Permission | Description |
|--------|-----|-----------|-------------|
| GET | /api/roles | roles.view | List all roles |
| POST | /api/roles | roles.create | Create new role |
| GET | /api/roles/{id} | roles.view | Get role details |
| PUT | /api/roles/{id} | roles.edit | Update role |
| DELETE | /api/roles/{id} | roles.delete | Delete role |
| GET | /api/roles/{id}/permissions | roles.view | Get role permissions |
| PUT | /api/roles/{id}/permissions | roles.assign_permission | Update role permissions |

### 6.2 Permission Controller

| Method | URI | Permission | Description |
|--------|-----|-----------|-------------|
| GET | /api/permissions | roles.view | List all permissions (grouped by module) |

---

## 7. Frontend Pages

### 7.1 Roles List Page

Similar to DepartmentList page:
- Table columns: Name, Slug, Description, User Count, Actions
- Actions: Edit, Delete (with confirmation)
- "Add New Role" button

### 7.2 Role Form Page (with Permission Matrix)

```
┌─────────────────────────────────────────────────────────────┐
│ Edit Role: Support                                    [Save]│
├─────────────────────────────────────────────────────────────┤
│ Name: [Support            ]                                │
│ Slug: [support           ] (auto-generated, editable)      │
│ Desc: [Helpdesk support staff]                             │
├─────────────────────────────────────────────────────────────┤
│ PERMISSIONS                                               │
├─────────────────────────────────────────────────────────────┤
│ Module      │ View │ Create │ Edit │ Delete │ Assign │ Other│
│────────────│──────│────────│──────│────────│────────│──────│
│ Dashboard   │  ☑   │   -    │  -   │   -    │   -    │  -   │
│ Tickets     │  ☑   │   ☑    │  ☑   │   -    │   ☑    │ ...  │
│ Users       │  ☑   │   -    │  -   │   -    │   -    │  -   │
│ Categories  │  -   │   -    │  -   │   -    │   -    │  -   │
│ Departments │  -   │   -    │  -   │   -    │   -    │  -   │
│ Roles       │  -   │   -    │  -   │   -    │   -    │  -   │
│ Work Logs   │  ☑   │   ☑    │  ☑   │   -    │   -    │  -   │
└─────────────────────────────────────────────────────────────┘
```

### 7.3 Dynamic Sidebar

Replace hardcoded NAV_ITEMS with API-driven menu:

```javascript
// Frontend: Fetch permissions on login
const { user } = useAuth()
const { data: permissions } = usePermissions()

// Filter navigation based on permissions
const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, permission: 'dashboard.view', to: '/' },
  { label: 'Tickets', icon: Ticket, permission: 'tickets.view', to: '/tickets' },
  { label: 'Create Ticket', icon: PlusCircle, permission: 'tickets.create', to: '/tickets/create' },
  { label: 'Users', icon: Users, permission: 'users.view', to: '/users' },
  { label: 'Categories', icon: Tag, permission: 'categories.view', to: '/categories' },
  { label: 'Departments', icon: Building, permission: 'departments.view', to: '/departments' },
  { label: 'Roles', icon: Shield, permission: 'roles.view', to: '/roles' },
].filter(item => permissions.includes(item.permission))
```

---

## 8. Seeders

### 8.1 PermissionSeeder

```php
class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            // Dashboard
            ['key' => 'dashboard.view', 'module' => 'dashboard', 'action' => 'view', 'description' => 'View dashboard'],

            // Tickets
            ['key' => 'tickets.view', 'module' => 'tickets', 'action' => 'view', 'description' => 'View own tickets'],
            ['key' => 'tickets.view_all', 'module' => 'tickets', 'action' => 'view_all', 'description' => 'View all tickets'],
            ['key' => 'tickets.create', 'module' => 'tickets', 'action' => 'create', 'description' => 'Create new tickets'],
            ['key' => 'tickets.edit', 'module' => 'tickets', 'action' => 'edit', 'description' => 'Edit tickets'],
            ['key' => 'tickets.delete', 'module' => 'tickets', 'action' => 'delete', 'description' => 'Delete tickets'],
            ['key' => 'tickets.assign', 'module' => 'tickets', 'action' => 'assign', 'description' => 'Assign tickets'],
            ['key' => 'tickets.change_status', 'module' => 'tickets', 'action' => 'change_status', 'description' => 'Change ticket status'],
            ['key' => 'tickets.change_priority', 'module' => 'tickets', 'action' => 'change_priority', 'description' => 'Change ticket priority'],
            ['key' => 'tickets.update_deadline', 'module' => 'tickets', 'action' => 'update_deadline', 'description' => 'Update deadlines'],
            ['key' => 'tickets.resolve', 'module' => 'tickets', 'action' => 'resolve', 'description' => 'Resolve tickets'],
            ['key' => 'tickets.close', 'module' => 'tickets', 'action' => 'close', 'description' => 'Close tickets'],

            // Users
            ['key' => 'users.view', 'module' => 'users', 'action' => 'view', 'description' => 'View users'],
            ['key' => 'users.create', 'module' => 'users', 'action' => 'create', 'description' => 'Create users'],
            ['key' => 'users.edit', 'module' => 'users', 'action' => 'edit', 'description' => 'Edit users'],
            ['key' => 'users.delete', 'module' => 'users', 'action' => 'delete', 'description' => 'Delete users'],

            // Categories
            ['key' => 'categories.view', 'module' => 'categories', 'action' => 'view', 'description' => 'View categories'],
            ['key' => 'categories.create', 'module' => 'categories', 'action' => 'create', 'description' => 'Create categories'],
            ['key' => 'categories.edit', 'module' => 'categories', 'action' => 'edit', 'description' => 'Edit categories'],
            ['key' => 'categories.delete', 'module' => 'categories', 'action' => 'delete', 'description' => 'Delete categories'],

            // Departments
            ['key' => 'departments.view', 'module' => 'departments', 'action' => 'view', 'description' => 'View departments'],
            ['key' => 'departments.create', 'module' => 'departments', 'action' => 'create', 'description' => 'Create departments'],
            ['key' => 'departments.edit', 'module' => 'departments', 'action' => 'edit', 'description' => 'Edit departments'],
            ['key' => 'departments.delete', 'module' => 'departments', 'action' => 'delete', 'description' => 'Delete departments'],

            // Roles
            ['key' => 'roles.view', 'module' => 'roles', 'action' => 'view', 'description' => 'View roles'],
            ['key' => 'roles.create', 'module' => 'roles', 'action' => 'create', 'description' => 'Create roles'],
            ['key' => 'roles.edit', 'module' => 'roles', 'action' => 'edit', 'description' => 'Edit roles'],
            ['key' => 'roles.delete', 'module' => 'roles', 'action' => 'delete', 'description' => 'Delete roles'],
            ['key' => 'roles.assign_permission', 'module' => 'roles', 'action' => 'assign_permission', 'description' => 'Assign permissions to roles'],

            // Work Logs
            ['key' => 'worklogs.view', 'module' => 'worklogs', 'action' => 'view', 'description' => 'View work logs'],
            ['key' => 'worklogs.create', 'module' => 'worklogs', 'action' => 'create', 'description' => 'Create work logs'],
            ['key' => 'worklogs.edit', 'module' => 'worklogs', 'action' => 'edit', 'description' => 'Edit work logs'],
            ['key' => 'worklogs.delete', 'module' => 'worklogs', 'action' => 'delete', 'description' => 'Delete work logs'],
        ];

        foreach ($permissions as $permission) {
            Permission::updateOrCreate(['key' => $permission['key']], $permission);
        }
    }
}
```

### 8.2 RolePermissionSeeder

```php
class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        $admin = Role::where('slug', 'admin')->first();
        $support = Role::where('slug', 'support')->first();
        $technician = Role::where('slug', 'technician')->first();
        $manager = Role::where('slug', 'manager')->first();
        $employee = Role::where('slug', 'employee')->first();

        // Admin: all permissions
        $adminPermissions = Permission::where('key', 'like', '%')->get();
        $admin->permissions()->sync($adminPermissions->pluck('id'));

        // Support
        $support->permissions()->sync([
            Permission::where('key', 'dashboard.view')->first()->id,
            Permission::where('key', 'tickets.view')->first()->id,
            Permission::where('key', 'tickets.view_all')->first()->id,
            Permission::where('key', 'tickets.create')->first()->id,
            Permission::where('key', 'tickets.edit')->first()->id,
            Permission::where('key', 'tickets.assign')->first()->id,
            Permission::where('key', 'tickets.change_status')->first()->id,
            Permission::where('key', 'tickets.change_priority')->first()->id,
            Permission::where('key', 'tickets.update_deadline')->first()->id,
            Permission::where('key', 'tickets.resolve')->first()->id,
            Permission::where('key', 'tickets.close')->first()->id,
            Permission::where('key', 'users.view')->first()->id,
            Permission::where('key', 'worklogs.view')->first()->id,
            Permission::where('key', 'worklogs.create')->first()->id,
            Permission::where('key', 'worklogs.edit')->first()->id,
        ]);

        // Technician
        $technician->permissions()->sync([
            Permission::where('key', 'dashboard.view')->first()->id,
            Permission::where('key', 'tickets.view')->first()->id,
            Permission::where('key', 'tickets.edit')->first()->id,
            Permission::where('key', 'tickets.change_status')->first()->id,
            Permission::where('key', 'tickets.resolve')->first()->id,
            Permission::where('key', 'worklogs.view')->first()->id,
            Permission::where('key', 'worklogs.create')->first()->id,
            Permission::where('key', 'worklogs.edit')->first()->id,
        ]);

        // Manager
        $manager->permissions()->sync([
            Permission::where('key', 'dashboard.view')->first()->id,
            Permission::where('key', 'tickets.view')->first()->id,
            Permission::where('key', 'tickets.view_all')->first()->id,
            Permission::where('key', 'users.view')->first()->id,
        ]);

        // Employee
        $employee->permissions()->sync([
            Permission::where('key', 'dashboard.view')->first()->id,
            Permission::where('key', 'tickets.view')->first()->id,
            Permission::where('key', 'tickets.create')->first()->id,
            Permission::where('key', 'tickets.close')->first()->id,
        ]);
    }
}
```

---

## 9. Feature Tests

```php
class PermissionTest extends TestCase
{
    public function test_user_without_permission_cannot_create_ticket(): void
    {
        $employee = User::factory()->create(['role_id' => Role::where('slug', 'employee')->first()->id]);

        // Revoke create permission from employee
        $employee->role->permissions()->detach(
            Permission::where('key', 'tickets.create')->first()->id
        );

        $this->actingAs($employee, 'sanctum');

        $response = $this->postJson('/api/tickets', [
            'title' => 'Test Ticket',
            'description' => 'Test Description',
        ]);

        $response->assertStatus(403);
    }

    public function test_user_with_permission_can_create_ticket(): void
    {
        $employee = User::factory()->create(['role_id' => Role::where('slug', 'employee')->first()->id]);

        $this->actingAs($employee, 'sanctum');

        $response = $this->postJson('/api/tickets', [
            'title' => 'Test Ticket',
            'description' => 'Test Description',
        ]);

        $response->assertStatus(201);
    }

    public function test_technician_can_only_view_assigned_tickets(): void
    {
        $technician = User::factory()->create(['role_id' => Role::where('slug', 'technician')->first()->id);
        $otherTicket = Ticket::factory()->create(['assigned_to' => null]);
        $assignedTicket = Ticket::factory()->create(['assigned_to' => $technician->id]);

        $this->actingAs($technician, 'sanctum');

        $response = $this->getJson('/api/tickets/' . $otherTicket->id);
        $response->assertStatus(403);

        $response = $this->getJson('/api/tickets/' . $assignedTicket->id);
        $response->assertStatus(200);
    }
}
```

---

## 10. Migration Commands

```bash
# Run fresh migration and seed
php artisan migrate:fresh --seed --seeder=PermissionSeeder,RolePermissionSeeder

# Or sequentially
php artisan migrate
php artisan db:seed --class=PermissionSeeder
php artisan db:seed --class=RolePermissionSeeder
```

---

## 11. Rollback Plan

If issues arise in production:

1. Roles remain intact (existing data not affected)
2. `role_permission` pivot is new - if issues, can truncate
3. `permissions` table is new - if critical issues, can drop and revert to old role checks
4. Keep old `isAdmin()`, `isSupport()` etc methods as fallback until full verification

---

## 12. Files to Create/Modify

### New Files
- `database/migrations/2026_01_01_000003_create_permissions_table.php`
- `database/migrations/2026_01_01_000004_create_role_permission_table.php`
- `database/seeders/PermissionSeeder.php`
- `database/seeders/RolePermissionSeeder.php`
- `app/Models/Permission.php`
- `app/Policies/PermissionPolicy.php`
- `app/Http/Middleware/CheckPermission.php`
- `app/Http/Requests/StoreRoleRequest.php`
- `app/Http/Requests/UpdateRoleRequest.php`
- `app/Http/Resources/PermissionResource.php`
- `app/Http/Controllers/Api/PermissionController.php`
- `frontend/src/pages/roles/RoleList.jsx`
- `frontend/src/pages/roles/RoleForm.jsx`
- `frontend/src/hooks/usePermissions.js`

### Files to Modify
- `app/Models/Role.php` - add permissions relationship
- `app/Models/User.php` - add permission helpers
- `app/Policies/TicketPolicy.php` - use permission checks
- `app/Policies/UserPolicy.php` - use permission checks
- `app/Policies/DepartmentPolicy.php` - use permission checks
- `app/Policies/CategoryPolicy.php` - use permission checks
- `app/Providers/AuthServiceProvider.php` - register gate
- `routes/api.php` - add role routes, add permission middleware
- `database/seeders/DatabaseSeeder.php` - add new seeders
- `frontend/src/layouts/MainLayout.jsx` - dynamic sidebar
- `frontend/src/App.jsx` - add roles routes
