<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Department;
use App\Models\Role;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TicketTest extends TestCase
{
    use RefreshDatabase;

    private User $employee;
    private User $support;
    private User $technician;
    private User $admin;
    private Category $category;
    private Department $department;

    protected function setUp(): void
    {
        parent::setUp();

        $this->department = Department::create(['name' => 'IT', 'slug' => 'it', 'description' => 'Information Technology']);
        $this->category = Category::create(['name' => 'Software', 'slug' => 'software', 'description' => 'Software issues']);

        $employeeRole = Role::create(['name' => 'Employee', 'slug' => 'employee']);
        $supportRole = Role::create(['name' => 'Support', 'slug' => 'support']);
        $technicianRole = Role::create(['name' => 'Technician', 'slug' => 'technician']);
        $adminRole = Role::create(['name' => 'Admin', 'slug' => 'admin']);

        $this->employee = User::create([
            'name' => 'Employee User',
            'email' => 'employee@helpdesk.com',
            'password' => 'password',
            'role_id' => $employeeRole->id,
            'department_id' => $this->department->id,
            'is_active' => true,
        ]);

        $this->support = User::create([
            'name' => 'Support User',
            'email' => 'support@helpdesk.com',
            'password' => 'password',
            'role_id' => $supportRole->id,
            'department_id' => $this->department->id,
            'is_active' => true,
        ]);

        $this->technician = User::create([
            'name' => 'Technician User',
            'email' => 'technician@helpdesk.com',
            'password' => 'password',
            'role_id' => $technicianRole->id,
            'department_id' => $this->department->id,
            'is_active' => true,
        ]);

        $this->admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@helpdesk.com',
            'password' => 'password',
            'role_id' => $adminRole->id,
            'department_id' => $this->department->id,
            'is_active' => true,
        ]);
    }

    public function test_employee_can_create_ticket(): void
    {
        $token = $this->employee->createToken('test-token')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/tickets', [
                'title' => 'Server is down',
                'description' => 'The main server is not responding',
                'type' => 'INCIDENT',
                'category_id' => $this->category->id,
                'priority' => 'HIGH',
            ]);

        $response->assertCreated()
            ->assertJson([
                'success' => true,
                'message' => 'Ticket created successfully',
            ]);

        $this->assertDatabaseHas('tickets', [
            'title' => 'Server is down',
            'requester_id' => $this->employee->id,
            'status' => 'OPEN',
        ]);
    }

    public function test_ticket_number_is_auto_generated(): void
    {
        $token = $this->employee->createToken('test-token')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/tickets', [
                'title' => 'Test ticket',
                'description' => 'Test description',
                'type' => 'INCIDENT',
                'category_id' => $this->category->id,
                'priority' => 'MEDIUM',
            ]);

        $response->assertCreated();

        $ticket = Ticket::first();
        $this->assertNotNull($ticket->ticket_number);
        $this->assertMatchesRegularExpression('/^INC-\d{4}-\d{6}$/', $ticket->ticket_number);
    }

    public function test_employee_can_view_own_ticket(): void
    {
        $ticket = Ticket::create([
            'title' => 'My ticket',
            'description' => 'My problem',
            'type' => 'INCIDENT',
            'category_id' => $this->category->id,
            'priority' => 'LOW',
            'status' => 'OPEN',
            'requester_id' => $this->employee->id,
            'department_id' => $this->department->id,
        ]);

        $token = $this->employee->createToken('test-token')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson("/api/tickets/{$ticket->id}");

        $response->assertOk();
    }

    public function test_employee_cannot_view_other_employee_ticket(): void
    {
        $otherEmployeeRole = Role::where('slug', 'employee')->first();
        $otherEmployee = User::create([
            'name' => 'Other Employee',
            'email' => 'other@helpdesk.com',
            'password' => 'password',
            'role_id' => $otherEmployeeRole->id,
            'department_id' => $this->department->id,
            'is_active' => true,
        ]);

        $ticket = Ticket::create([
            'title' => 'Other employee ticket',
            'description' => 'Other problem',
            'type' => 'INCIDENT',
            'category_id' => $this->category->id,
            'priority' => 'LOW',
            'status' => 'OPEN',
            'requester_id' => $otherEmployee->id,
            'department_id' => $this->department->id,
        ]);

        $token = $this->employee->createToken('test-token')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson("/api/tickets/{$ticket->id}");

        $response->assertForbidden();
    }

    public function test_support_can_view_all_tickets(): void
    {
        Ticket::create([
            'title' => 'Some ticket',
            'description' => 'Some problem',
            'type' => 'INCIDENT',
            'category_id' => $this->category->id,
            'priority' => 'LOW',
            'status' => 'OPEN',
            'requester_id' => $this->employee->id,
            'department_id' => $this->department->id,
        ]);

        $token = $this->support->createToken('test-token')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/tickets');

        $response->assertOk();
    }

    public function test_support_can_assign_ticket(): void
    {
        $ticket = Ticket::create([
            'title' => 'Ticket to assign',
            'description' => 'Needs assignment',
            'type' => 'INCIDENT',
            'category_id' => $this->category->id,
            'priority' => 'MEDIUM',
            'status' => 'OPEN',
            'requester_id' => $this->employee->id,
            'department_id' => $this->department->id,
        ]);

        $token = $this->support->createToken('test-token')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson("/api/tickets/{$ticket->id}/assign", [
                'assigned_to' => $this->technician->id,
            ]);

        $response->assertOk();

        $this->assertDatabaseHas('tickets', [
            'id' => $ticket->id,
            'assigned_to' => $this->technician->id,
            'status' => 'ASSIGNED',
        ]);
    }

    public function test_technician_can_update_status(): void
    {
        $ticket = Ticket::create([
            'title' => 'Assigned ticket',
            'description' => 'Assigned to me',
            'type' => 'INCIDENT',
            'category_id' => $this->category->id,
            'priority' => 'HIGH',
            'status' => 'ASSIGNED',
            'requester_id' => $this->employee->id,
            'department_id' => $this->department->id,
            'assigned_to' => $this->technician->id,
        ]);

        $token = $this->technician->createToken('test-token')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->putJson("/api/tickets/{$ticket->id}/status", [
                'status' => 'IN_PROGRESS',
            ]);

        $response->assertOk();

        $this->assertDatabaseHas('tickets', [
            'id' => $ticket->id,
            'status' => 'IN_PROGRESS',
        ]);
    }

    public function test_invalid_status_transition_is_rejected(): void
    {
        $ticket = Ticket::create([
            'title' => 'Open ticket',
            'description' => 'Still open',
            'type' => 'INCIDENT',
            'category_id' => $this->category->id,
            'priority' => 'MEDIUM',
            'status' => 'OPEN',
            'requester_id' => $this->employee->id,
            'department_id' => $this->department->id,
        ]);

        $token = $this->support->createToken('test-token')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->putJson("/api/tickets/{$ticket->id}/status", [
                'status' => 'RESOLVED',
            ]);

        $response->assertStatus(422);
    }

    public function test_technician_can_resolve_ticket(): void
    {
        $ticket = Ticket::create([
            'title' => 'In progress ticket',
            'description' => 'Working on it',
            'type' => 'INCIDENT',
            'category_id' => $this->category->id,
            'priority' => 'HIGH',
            'status' => 'IN_PROGRESS',
            'requester_id' => $this->employee->id,
            'department_id' => $this->department->id,
            'assigned_to' => $this->technician->id,
        ]);

        $token = $this->technician->createToken('test-token')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->putJson("/api/tickets/{$ticket->id}/status", [
                'status' => 'RESOLVED',
            ]);

        $response->assertOk();

        $this->assertDatabaseHas('tickets', [
            'id' => $ticket->id,
            'status' => 'RESOLVED',
        ]);
    }

    public function test_employee_cannot_change_ticket_status(): void
    {
        $ticket = Ticket::create([
            'title' => 'My open ticket',
            'description' => 'My problem',
            'type' => 'INCIDENT',
            'category_id' => $this->category->id,
            'priority' => 'LOW',
            'status' => 'OPEN',
            'requester_id' => $this->employee->id,
            'department_id' => $this->department->id,
        ]);

        $token = $this->employee->createToken('test-token')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->putJson("/api/tickets/{$ticket->id}/status", [
                'status' => 'IN_PROGRESS',
            ]);

        $response->assertForbidden();
    }

    public function test_employee_cannot_assign_ticket(): void
    {
        $ticket = Ticket::create([
            'title' => 'My ticket',
            'description' => 'My problem',
            'type' => 'INCIDENT',
            'category_id' => $this->category->id,
            'priority' => 'LOW',
            'status' => 'OPEN',
            'requester_id' => $this->employee->id,
            'department_id' => $this->department->id,
        ]);

        $token = $this->employee->createToken('test-token')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson("/api/tickets/{$ticket->id}/assign", [
                'assigned_to' => $this->technician->id,
            ]);

        $response->assertForbidden();
    }

    public function test_ticket_history_is_recorded_on_creation(): void
    {
        $token = $this->employee->createToken('test-token')->plainTextToken;

        $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/tickets', [
                'title' => 'Ticket with history',
                'description' => 'Testing history',
                'type' => 'REQUEST',
                'category_id' => $this->category->id,
                'priority' => 'LOW',
            ]);

        $ticket = Ticket::first();
        $this->assertDatabaseHas('ticket_histories', [
            'ticket_id' => $ticket->id,
            'action' => 'created',
        ]);
    }
}
