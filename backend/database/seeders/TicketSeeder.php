<?php

namespace Database\Seeders;

use App\Models\Ticket;
use App\Models\TicketComment;
use App\Models\TicketHistory;
use App\Models\TicketWorkLog;
use App\Models\User;
use App\Models\Category;
use App\Models\Department;
use App\Models\SlaConfiguration;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class TicketSeeder extends Seeder
{
    public function run(): void
    {
        $employees = User::where('role_id', 5)->get();
        $technicians = User::where('role_id', 3)->get();
        $supports = User::where('role_id', 2)->get();
        $admin = User::where('role_id', 1)->first();

        $categories = Category::all();
        $departments = Department::all();
        $slaConfigs = SlaConfiguration::all()->keyBy('priority');

        $ticketData = [
            ['title' => 'Laptop not turning on', 'description' => 'My laptop suddenly stopped working. The power button does not respond when pressed.', 'type' => 'INCIDENT', 'priority' => 'HIGH', 'status' => 'OPEN', 'category' => 'hardware', 'department' => 'it'],
            ['title' => 'Cannot access email', 'description' => 'I am unable to access my email account since this morning.', 'type' => 'INCIDENT', 'priority' => 'HIGH', 'status' => 'OPEN', 'category' => 'account-access', 'department' => 'it'],
            ['title' => 'Request new monitor', 'description' => 'I need a second monitor for my workstation to improve productivity.', 'type' => 'REQUEST', 'priority' => 'LOW', 'status' => 'OPEN', 'category' => 'hardware', 'department' => 'it'],
            ['title' => 'Software installation request', 'description' => 'Please install Adobe Photoshop on my workstation for design work.', 'type' => 'REQUEST', 'priority' => 'MEDIUM', 'status' => 'OPEN', 'category' => 'software', 'department' => 'it'],
            ['title' => 'Printer not working', 'description' => 'The office printer on 3rd floor is not responding to print jobs.', 'type' => 'INCIDENT', 'priority' => 'MEDIUM', 'status' => 'OPEN', 'category' => 'hardware', 'department' => 'operations'],
            ['title' => 'Server running slow', 'description' => 'The main application server is responding very slowly.', 'type' => 'INCIDENT', 'priority' => 'CRITICAL', 'status' => 'ASSIGNED', 'category' => 'server', 'department' => 'it', 'assigned_to' => 4],
            ['title' => 'VPN connection issues', 'description' => 'Multiple users reporting VPN disconnections throughout the day.', 'type' => 'INCIDENT', 'priority' => 'HIGH', 'status' => 'ASSIGNED', 'category' => 'network', 'department' => 'it', 'assigned_to' => 5],
            ['title' => 'Database backup failed', 'description' => 'The nightly database backup job failed with timeout error.', 'type' => 'INCIDENT', 'priority' => 'HIGH', 'status' => 'ASSIGNED', 'category' => 'database', 'department' => 'it', 'assigned_to' => 4],
            ['title' => 'Application crashing', 'description' => 'The CRM application keeps crashing when generating reports.', 'type' => 'INCIDENT', 'priority' => 'HIGH', 'status' => 'IN_PROGRESS', 'category' => 'application', 'department' => 'it', 'assigned_to' => 5],
            ['title' => 'IoT sensor offline', 'description' => 'Temperature sensor in warehouse is showing offline status.', 'type' => 'INCIDENT', 'priority' => 'MEDIUM', 'status' => 'IN_PROGRESS', 'category' => 'iot', 'department' => 'maintenance', 'assigned_to' => 6],
            ['title' => 'Fuel system alert', 'description' => 'Fuel management system showing incorrect fuel level readings.', 'type' => 'INCIDENT', 'priority' => 'HIGH', 'status' => 'IN_PROGRESS', 'category' => 'fuel-management', 'department' => 'operations', 'assigned_to' => 6],
            ['title' => 'New employee account setup', 'description' => 'Please create accounts for 3 new employees joining next week.', 'type' => 'REQUEST', 'priority' => 'MEDIUM', 'status' => 'IN_PROGRESS', 'category' => 'account-access', 'department' => 'it', 'assigned_to' => 4],
            ['title' => 'Network switch replacement', 'description' => 'The network switch in building B needs replacement.', 'type' => 'REQUEST', 'priority' => 'MEDIUM', 'status' => 'PENDING', 'category' => 'network', 'department' => 'it', 'assigned_to' => 5],
            ['title' => 'Monitor calibration', 'description' => 'Production monitors need to be recalibrated.', 'type' => 'REQUEST', 'priority' => 'LOW', 'status' => 'PENDING', 'category' => 'monitoring-system', 'department' => 'maintenance', 'assigned_to' => 6],
            ['title' => 'WiFi password reset', 'description' => 'Please reset the guest WiFi password.', 'type' => 'REQUEST', 'priority' => 'LOW', 'status' => 'RESOLVED', 'category' => 'network', 'department' => 'it', 'assigned_to' => 4],
            ['title' => 'Outlook configuration', 'description' => 'Cannot configure Outlook with new email account.', 'type' => 'INCIDENT', 'priority' => 'MEDIUM', 'status' => 'RESOLVED', 'category' => 'software', 'department' => 'it', 'assigned_to' => 5],
            ['title' => 'Keyboard replacement', 'description' => 'My keyboard has several keys not working.', 'type' => 'REQUEST', 'priority' => 'LOW', 'status' => 'RESOLVED', 'category' => 'hardware', 'department' => 'it', 'assigned_to' => 4],
            ['title' => 'Password expired', 'description' => 'My domain password has expired and I cannot login.', 'type' => 'INCIDENT', 'priority' => 'HIGH', 'status' => 'CLOSED', 'category' => 'account-access', 'department' => 'it', 'assigned_to' => 4],
            ['title' => 'Projector not working', 'description' => 'The meeting room projector is not displaying any image.', 'type' => 'INCIDENT', 'priority' => 'MEDIUM', 'status' => 'CLOSED', 'category' => 'hardware', 'department' => 'it', 'assigned_to' => 5],
            ['title' => 'Software update request', 'description' => 'Please update Windows on all department computers.', 'type' => 'REQUEST', 'priority' => 'LOW', 'status' => 'CLOSED', 'category' => 'software', 'department' => 'it', 'assigned_to' => 6],
            ['title' => 'Email not syncing on mobile', 'description' => 'My work email is not syncing on my mobile device.', 'type' => 'INCIDENT', 'priority' => 'MEDIUM', 'status' => 'OPEN', 'category' => 'application', 'department' => 'it'],
            ['title' => 'Request laptop upgrade', 'description' => 'My laptop is too slow for development work, please upgrade RAM and SSD.', 'type' => 'REQUEST', 'priority' => 'LOW', 'status' => 'OPEN', 'category' => 'hardware', 'department' => 'engineering'],
            ['title' => 'Security incident report', 'description' => 'I noticed suspicious activity on my computer.', 'type' => 'INCIDENT', 'priority' => 'CRITICAL', 'status' => 'OPEN', 'category' => 'software', 'department' => 'it'],
            ['title' => 'Access to shared drive', 'description' => 'I need access to the Finance shared drive.', 'type' => 'REQUEST', 'priority' => 'MEDIUM', 'status' => 'OPEN', 'category' => 'account-access', 'department' => 'finance'],
            ['title' => 'Laptop overheating', 'description' => 'My laptop is getting very hot and shutting down randomly.', 'type' => 'INCIDENT', 'priority' => 'HIGH', 'status' => 'OPEN', 'category' => 'hardware', 'department' => 'engineering'],
        ];

        $counters = ['INCIDENT' => 0, 'REQUEST' => 0];
        $year = now()->format('Y');

        foreach ($ticketData as $index => $data) {
            $category = $categories->firstWhere('slug', $data['category']);
            $department = $departments->firstWhere('slug', $data['department']);
            $sla = $slaConfigs[$data['priority']];
            $requester = $employees[$index % $employees->count()];

            $counters[$data['type']]++;
            $prefix = $data['type'] === 'INCIDENT' ? 'INC' : 'REQ';
            $ticketNumber = sprintf('%s-%s-%06d', $prefix, $year, $counters[$data['type']]);

            $ticket = Ticket::create([
                'ticket_number' => $ticketNumber,
                'title' => $data['title'],
                'description' => $data['description'],
                'type' => $data['type'],
                'priority' => $data['priority'],
                'status' => $data['status'],
                'category_id' => $category->id,
                'department_id' => $department->id,
                'requester_id' => $requester->id,
                'assigned_to' => $data['assigned_to'] ?? null,
                'assigned_at' => isset($data['assigned_to']) ? Carbon::now()->subHours(rand(1, 48)) : null,
                'assigned_by' => isset($data['assigned_to']) ? $admin->id : null,
                'response_due_at' => Carbon::now()->addHours($sla->response_hours),
                'resolution_due_at' => Carbon::now()->addHours($sla->resolution_hours),
                'resolved_at' => $data['status'] === 'RESOLVED' ? Carbon::now()->subHours(rand(1, 24)) : null,
                'closed_at' => $data['status'] === 'CLOSED' ? Carbon::now()->subHours(rand(1, 12)) : null,
            ]);

            if (isset($data['assigned_to'])) {
                TicketHistory::create([
                    'ticket_id' => $ticket->id,
                    'user_id' => $admin->id,
                    'action' => 'assigned_to',
                    'old_value' => null,
                    'new_value' => User::find($data['assigned_to'])->name,
                ]);
            }

            if ($data['status'] !== 'OPEN') {
                TicketHistory::create([
                    'ticket_id' => $ticket->id,
                    'user_id' => $admin->id,
                    'action' => 'status_changed',
                    'old_value' => 'OPEN',
                    'new_value' => $data['status'],
                ]);
            }

            if ($index % 3 === 0) {
                TicketComment::create([
                    'ticket_id' => $ticket->id,
                    'user_id' => $requester->id,
                    'message' => 'Please help me resolve this issue as soon as possible.',
                    'is_internal' => false,
                ]);
            }

            if (isset($data['assigned_to']) && $index % 2 === 0) {
                TicketComment::create([
                    'ticket_id' => $ticket->id,
                    'user_id' => $data['assigned_to'],
                    'message' => 'I am looking into this issue and will update you shortly.',
                    'is_internal' => false,
                ]);
            }

            if ($data['status'] === 'IN_PROGRESS' && isset($data['assigned_to'])) {
                TicketWorkLog::create([
                    'ticket_id' => $ticket->id,
                    'technician_id' => $data['assigned_to'],
                    'description' => 'Started investigating the issue',
                    'started_at' => Carbon::now()->subHours(2),
                    'ended_at' => null,
                    'duration_minutes' => 30,
                ]);
            }
        }
    }
}
