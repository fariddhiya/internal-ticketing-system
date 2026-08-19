<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DashboardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $data = $this->resource;

        if (isset($data['total']) && !isset($data['charts'])) {
            return [
                'my_open' => $data['open'] ?? 0,
                'my_pending' => $data['pending'] ?? 0,
                'my_resolved' => $data['resolved'] ?? 0,
                'my_closed' => $data['closed'] ?? 0,
                'recent_tickets' => $this->transformRecentTickets($data['recent_tickets'] ?? []),
            ];
        }

        if (isset($data['charts'])) {
            return [
                'total_tickets' => $data['total'] ?? 0,
                'open_tickets' => $data['open'] ?? 0,
                'in_progress_tickets' => $data['in_progress'] ?? 0,
                'pending_tickets' => $data['pending'] ?? 0,
                'resolved_tickets' => $data['resolved'] ?? 0,
                'closed_tickets' => $data['closed'] ?? 0,
                'critical_tickets' => $data['critical'] ?? 0,
                'overdue_tickets' => $data['overdue'] ?? 0,
                'status_breakdown' => $this->transformChartDataKeys($data['charts']['by_status'] ?? []),
                'priority_breakdown' => $this->transformChartDataKeys($data['charts']['by_priority'] ?? []),
                'category_breakdown' => $this->transformChartDataKeys($data['charts']['by_category'] ?? []),
                'department_breakdown' => $this->transformChartDataKeys($data['department_breakdown'] ?? []),
                'avg_resolution_time' => $data['avg_resolution_time_hours'] ?? null,
                'sla_compliance' => $data['sla_compliance_percentage'] ?? null,
                'recent_tickets' => $this->transformRecentTickets($data['recent_tickets'] ?? []),
            ];
        }

        return $data;
    }

    private function transformChartDataKeys(array $data): array
    {
        return $data;
    }

    private function transformRecentTickets($tickets): array
    {
        return $tickets->map(function ($ticket) {
            return [
                'id' => $ticket->id,
                'ticket_number' => $ticket->ticket_number,
                'subject' => $ticket->title,
                'priority' => $ticket->priority,
                'status' => $ticket->status,
                'created_at' => $ticket->created_at,
            ];
        })->toArray();
    }
}
