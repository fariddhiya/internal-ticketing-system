<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\TicketWorkLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

class WorkLogService
{
    public function __construct(
        private HistoryService $historyService
    ) {}

    public function addWorkLog(Ticket $ticket, array $data, User $technician): TicketWorkLog
    {
        $workLog = TicketWorkLog::create([
            'ticket_id' => $ticket->id,
            'technician_id' => $technician->id,
            'description' => $data['description'],
            'started_at' => $data['started_at'],
            'ended_at' => $data['ended_at'] ?? null,
            'duration_minutes' => $data['duration_minutes'] ?? null,
        ]);

        $duration = $data['duration_minutes'] ?? 'unknown';
        $this->historyService->record(
            $ticket,
            'work_log_added',
            null,
            sprintf('%s minutes - %s', $duration, $data['description']),
            $technician
        );

        return $workLog->load('technician');
    }

    public function getWorkLogs(Ticket $ticket): Collection
    {
        return $ticket->workLogs()
            ->with('technician')
            ->orderBy('created_at', 'desc')
            ->get();
    }
}
