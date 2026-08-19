<?php

namespace App\Services;

use App\Models\SlaConfiguration;
use App\Models\Ticket;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TicketService
{
    private const VALID_STATUS_TRANSITIONS = [
        'OPEN' => ['ASSIGNED', 'CLOSED'],
        'ASSIGNED' => ['IN_PROGRESS', 'CLOSED'],
        'IN_PROGRESS' => ['PENDING', 'RESOLVED', 'CLOSED'],
        'PENDING' => ['IN_PROGRESS', 'RESOLVED', 'CLOSED'],
        'RESOLVED' => ['CLOSED', 'IN_PROGRESS'],
        'CLOSED' => [],
    ];

    private const VALID_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

    public function __construct(
        private HistoryService $historyService,
        private NotificationService $notificationService
    ) {}

    public function createTicket(array $data, User $requester): Ticket
    {
        return DB::transaction(function () use ($data, $requester) {
            $createdAt = Carbon::now();
            $slaDates = $this->calculateSlaDueDates($data['priority'], $createdAt);

            $ticket = Ticket::create([
                'title' => $data['title'],
                'description' => $data['description'],
                'type' => $data['type'],
                'category_id' => $data['category_id'],
                'priority' => $data['priority'],
                'status' => 'OPEN',
                'requester_id' => $requester->id,
                'department_id' => $requester->department_id,
                'response_due_at' => $data['response_due_at'] ?? $slaDates['response_due_at'],
                'resolution_due_at' => $data['resolution_due_at'] ?? $slaDates['resolution_due_at'],
            ]);

            $this->historyService->record(
                $ticket,
                'created',
                null,
                'Ticket created',
                $requester
            );

            $this->notificationService->sendTicketCreated($ticket);

            return $ticket->load(['requester', 'category', 'department']);
        });
    }

    public function updateStatus(Ticket $ticket, string $newStatus, User $user): Ticket
    {
        $oldStatus = $ticket->status;

        if ($oldStatus === 'CLOSED') {
            throw ValidationException::withMessages([
                'status' => ['Closed tickets cannot be reopened.'],
            ]);
        }

        if (!in_array($newStatus, self::VALID_STATUS_TRANSITIONS[$oldStatus] ?? [])) {
            throw ValidationException::withMessages([
                'status' => ["Cannot transition from {$oldStatus} to {$newStatus}."],
            ]);
        }

        return DB::transaction(function () use ($ticket, $newStatus, $oldStatus, $user) {
            $updateData = ['status' => $newStatus];

            if ($newStatus === 'RESOLVED') {
                $updateData['resolved_at'] = now();
            } elseif ($newStatus === 'CLOSED') {
                $updateData['closed_at'] = now();
            }

            $ticket->update($updateData);

            $this->historyService->record(
                $ticket,
                'status_changed',
                $oldStatus,
                $newStatus,
                $user
            );

            $this->notificationService->sendStatusChanged($ticket, $oldStatus);

            return $ticket->fresh(['requester', 'assignee', 'category', 'department']);
        });
    }

    public function assignTicket(Ticket $ticket, int $assignToUserId, User $assignedBy): Ticket
    {
        $assignee = User::findOrFail($assignToUserId);

        return DB::transaction(function () use ($ticket, $assignee, $assignedBy) {
            $oldAssignee = $ticket->assigned_to ? $ticket->assignee?->name : null;

            $ticket->update([
                'assigned_to' => $assignee->id,
                'assigned_at' => now(),
                'assigned_by' => $assignedBy->id,
                'status' => 'ASSIGNED',
            ]);

            $this->historyService->record(
                $ticket,
                'assigned',
                $oldAssignee,
                $assignee->name,
                $assignedBy
            );

            $this->notificationService->sendTicketAssigned($ticket, $assignee);

            return $ticket->fresh(['requester', 'assignee', 'category', 'department']);
        });
    }

    public function getTickets(array $filters, User $user): LengthAwarePaginator
    {
        $query = Ticket::query()
            ->with(['requester', 'assignee', 'category', 'department']);

        if ($user->isEmployee()) {
            $query->where('requester_id', $user->id);
        } elseif ($user->isTechnician()) {
            $query->where(function (Builder $q) use ($user) {
                $q->where('assigned_to', $user->id)
                  ->orWhere('department_id', $user->department_id);
            });
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('ticket_number', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['status'])) {
            $statuses = is_array($filters['status']) ? $filters['status'] : [$filters['status']];
            $query->whereIn('status', $statuses);
        }

        if (!empty($filters['priority'])) {
            $priorities = is_array($filters['priority']) ? $filters['priority'] : [$filters['priority']];
            $query->whereIn('priority', $priorities);
        }

        if (!empty($filters['type'])) {
            $types = is_array($filters['type']) ? $filters['type'] : [$filters['type']];
            $query->whereIn('type', $types);
        }

        if (!empty($filters['category_id'])) {
            $query->where('category_id', $filters['category_id']);
        }

        if (!empty($filters['department_id'])) {
            $query->where('department_id', $filters['department_id']);
        }

        if (!empty($filters['assigned_to'])) {
            $query->where('assigned_to', $filters['assigned_to']);
        }

        if (!empty($filters['date_from'])) {
            $query->where('created_at', '>=', $filters['date_from']);
        }

        if (!empty($filters['date_to'])) {
            $query->where('created_at', '<=', $filters['date_to']);
        }

        $perPage = $filters['per_page'] ?? 15;

        return $query->orderBy('created_at', 'desc')->paginate($perPage);
    }

    public function getTicketDetail(Ticket $ticket): Ticket
    {
        return $ticket->load([
            'requester',
            'assignee',
            'category',
            'department',
            'comments.user',
            'attachments.user',
            'histories.user',
            'workLogs.technician',
        ]);
    }

    public function updatePriority(Ticket $ticket, string $priority, User $user): Ticket
    {
        if (!in_array($priority, self::VALID_PRIORITIES)) {
            throw ValidationException::withMessages([
                'priority' => ['The priority must be one of: LOW, MEDIUM, HIGH, CRITICAL.'],
            ]);
        }

        return DB::transaction(function () use ($ticket, $priority, $user) {
            $oldPriority = $ticket->priority;

            $slaDates = $this->calculateSlaDueDates($priority, $ticket->created_at);

            $ticket->update([
                'priority' => $priority,
                'response_due_at' => $slaDates['response_due_at'],
                'resolution_due_at' => $slaDates['resolution_due_at'],
            ]);

            $this->historyService->record(
                $ticket,
                'priority_changed',
                $oldPriority,
                $priority,
                $user
            );

            return $ticket->fresh(['requester', 'assignee', 'category', 'department']);
        });
    }

    public function calculateSlaDueDates(string $priority, Carbon $createdAt): array
    {
        $slaConfig = SlaConfiguration::where('priority', $priority)->first();

        if (!$slaConfig) {
            return [
                'response_due_at' => null,
                'resolution_due_at' => null,
            ];
        }

        $responseDueAt = $createdAt->copy()->addHours($slaConfig->response_hours);
        $resolutionDueAt = $createdAt->copy()->addHours($slaConfig->resolution_hours);

        return [
            'response_due_at' => $responseDueAt,
            'resolution_due_at' => $resolutionDueAt,
        ];
    }

    public function updateDeadline(Ticket $ticket, array $data, User $user): Ticket
    {
        return DB::transaction(function () use ($ticket, $data, $user) {
            $oldResponseDue = $ticket->response_due_at?->toIso8601String();
            $oldResolutionDue = $ticket->resolution_due_at?->toIso8601String();

            $updateData = [];

            if (isset($data['response_due_at'])) {
                $updateData['response_due_at'] = $data['response_due_at'];
            }

            if (isset($data['resolution_due_at'])) {
                $updateData['resolution_due_at'] = $data['resolution_due_at'];
            }

            if (!empty($updateData)) {
                $ticket->update($updateData);

                $newResponseDue = $ticket->fresh()->response_due_at?->toIso8601String();
                $newResolutionDue = $ticket->fresh()->resolution_due_at?->toIso8601String();

                $changes = [];
                if ($oldResponseDue !== $newResponseDue) {
                    $changes[] = "Response deadline: {$oldResponseDue} → {$newResponseDue}";
                }
                if ($oldResolutionDue !== $newResolutionDue) {
                    $changes[] = "Resolution deadline: {$oldResolutionDue} → {$newResolutionDue}";
                }

                if (!empty($changes)) {
                    $this->historyService->record(
                        $ticket,
                        'deadline_updated',
                        implode(', ', [$oldResponseDue, $oldResolutionDue]),
                        implode(' | ', $changes),
                        $user
                    );
                }
            }

            return $ticket->fresh(['requester', 'assignee', 'category', 'department']);
        });
    }
}
