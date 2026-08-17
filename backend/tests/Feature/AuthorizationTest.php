<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Department;
use App\Models\Role;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthorizationTest extends TestCase
{
    use RefreshDatabase;

    private User $employee;
    private User $support;
    private User $technician;
    private User $manager;
    private User $admin;
    private Category $category;
    private Department $department;

    protected function setUp(): void
    {
        parent::setUp();

        $this->department = Department::create(['name' => 'IT', 'slug' => 'it', 'description' => 'IT']);
        $this->category = Category::create(['name' => 'Hardware', 'slug' => 'hardware', 'description' => 'Hardware']);

        $roles = [
            'employee' => Role::create(['name' => 'Employee', 'slug' => 'employee']),
            'support' => Role::create(['name' => 'Support', 'slug' => 'support']),
            'technician' => Role::create(['name' => 'Technician', 'slug' => 'technician']),
            'manager' => Role::create(['name' => 'Manager', 'slug' => 'manager']),
            'admin' => Role::create(['name' => 'Admin', 'slug' => 'admin']),
        ];

        foreach ($roles as $slug => $role) {
            ${$slug} = User::create([
                'name' => ucfirst($slug) . ' User',
                'email' => "{$slug}@helpdesk.com",
                'password' => 'password',
                'role_id' => $role->id,
                'department_id' => $this->department->id,
                'is_active' => true,
            ]);
        }

        $this->employee = $employee;
        $this->support = $support;
        $this->technician = $technician;
        $this->manager = $manager;
        $this->admin = $admin;
    }

    private function createTicket(User $requester, string $status = 'OPEN', ?User $assignee = null): Ticket
    {
        return Ticket::create([
            'title' => 'Test ticket',
            'description' => 'Test description',
            'type' => 'INCIDENT',
            'category_id' => $this->category->id,
            'priority' => 'MEDIUM',
            'status' => $status,
            'requester_id' => $requester->id,
            'department_id' => $this->department->id,
            'assigned_to' => $assignee?->id,
        ]);
    }

    public function test_employee_can_create_ticket(): void
    {
        $token = $this->employee->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/tickets', [
                'title' => 'New issue',
                'description' => 'Problem description',
                'type' => 'INCIDENT',
                'category_id' => $this->category->id,
                'priority' => 'LOW',
            ]);

        $response->assertCreated();
    }

    public function test_employee_cannot_view_ticket_list(): void
    {
        $token = $this->employee->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/tickets');

        $response->assertForbidden();
    }

    public function test_support_can_view_ticket_list(): void
    {
        $token = $this->support->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/tickets');

        $response->assertOk();
    }

    public function test_manager_can_view_ticket_list(): void
    {
        $token = $this->manager->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/tickets');

        $response->assertOk();
    }

    public function test_technician_can_view_ticket_list(): void
    {
        $token = $this->technician->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/tickets');

        $response->assertOk();
    }

    public function test_only_admin_can_delete_ticket(): void
    {
        $ticket = $this->createTicket($this->employee);

        // Support cannot delete
        $supportToken = $this->support->createToken('test')->plainTextToken;
        $this->withHeader('Authorization', "Bearer {$supportToken}")
            ->deleteJson("/api/tickets/{$ticket->id}")
            ->assertForbidden();

        // Employee cannot delete
        $employeeToken = $this->employee->createToken('test')->plainTextToken;
        $this->withHeader('Authorization', "Bearer {$employeeToken}")
            ->deleteJson("/api/tickets/{$ticket->id}")
            ->assertForbidden();

        // Admin can delete
        $adminToken = $this->admin->createToken('test')->plainTextToken;
        $this->withHeader('Authorization', "Bearer {$adminToken}")
            ->deleteJson("/api/tickets/{$ticket->id}")
            ->assertOk();
    }

    public function test_only_support_and_admin_can_change_priority(): void
    {
        $ticket = $this->createTicket($this->employee);

        // Employee cannot change priority
        $employeeToken = $this->employee->createToken('test')->plainTextToken;
        $this->withHeader('Authorization', "Bearer {$employeeToken}")
            ->putJson("/api/tickets/{$ticket->id}/priority", ['priority' => 'CRITICAL'])
            ->assertForbidden();

        // Support can change priority
        $supportToken = $this->support->createToken('test')->plainTextToken;
        $this->withHeader('Authorization', "Bearer {$supportToken}")
            ->putJson("/api/tickets/{$ticket->id}/priority", ['priority' => 'CRITICAL'])
            ->assertOk();
    }

    public function test_technician_can_only_change_assigned_ticket_status(): void
    {
        $otherTicket = $this->createTicket($this->employee, 'OPEN');
        $myTicket = $this->createTicket($this->employee, 'ASSIGNED', $this->technician);

        $token = $this->technician->createToken('test')->plainTextToken;

        // Cannot change status of unassigned ticket
        $this->withHeader('Authorization', "Bearer {$token}")
            ->putJson("/api/tickets/{$otherTicket->id}/status", ['status' => 'IN_PROGRESS'])
            ->assertForbidden();

        // Can change status of assigned ticket
        $this->withHeader('Authorization', "Bearer {$token}")
            ->putJson("/api/tickets/{$myTicket->id}/status", ['status' => 'IN_PROGRESS'])
            ->assertOk();
    }

    public function test_unauthenticated_user_cannot_access_any_endpoint(): void
    {
        $this->getJson('/api/tickets')->assertUnauthorized();
        $this->postJson('/api/tickets', [])->assertUnauthorized();
        $this->getJson('/api/users')->assertUnauthorized();
        $this->getJson('/api/dashboard')->assertUnauthorized();
    }

    public function test_employee_can_add_comment_to_own_ticket(): void
    {
        $ticket = $this->createTicket($this->employee);
        $token = $this->employee->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson("/api/tickets/{$ticket->id}/comments", [
                'message' => 'This is my comment',
            ]);

        $response->assertCreated();
    }

    public function test_employee_cannot_add_comment_to_other_ticket(): void
    {
        $ticket = $this->createTicket($this->support);
        $token = $this->employee->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson("/api/tickets/{$ticket->id}/comments", [
                'message' => 'Unauthorized comment',
            ]);

        $response->assertForbidden();
    }

    public function test_technician_can_add_comment_to_assigned_ticket(): void
    {
        $ticket = $this->createTicket($this->employee, 'ASSIGNED', $this->technician);
        $token = $this->technician->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson("/api/tickets/{$ticket->id}/comments", [
                'message' => 'Working on this issue',
            ]);

        $response->assertCreated();
    }

    public function test_ticket_data_does_not_expose_password(): void
    {
        $ticket = $this->createTicket($this->employee);
        $supportToken = $this->support->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$supportToken}")
            ->getJson("/api/tickets/{$ticket->id}");

        $response->assertOk();

        $data = $response->json('data');
        $this->assertArrayNotHasKey('password', $data);
        $this->assertArrayNotHasKey('remember_token', $data);

        if (isset($data['requester'])) {
            $this->assertArrayNotHasKey('password', $data['requester']);
        }
        if (isset($data['assignee'])) {
            $this->assertArrayNotHasKey('password', $data['assignee']);
        }
    }
}
