<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    public function getEmployeeDashboard(User $user): array
    {
        $tickets = Ticket::where('requester_id', $user->id);

        $recentTickets = Ticket::where('requester_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        return [
            'total' => (clone $tickets)->count(),
            'open' => (clone $tickets)->where('status', 'OPEN')->count(),
            'in_progress' => (clone $tickets)->where('status', 'IN_PROGRESS')->count(),
            'pending' => (clone $tickets)->where('status', 'PENDING')->count(),
            'resolved' => (clone $tickets)->where('status', 'RESOLVED')->count(),
            'closed' => (clone $tickets)->where('status', 'CLOSED')->count(),
            'recent_tickets' => $recentTickets,
        ];
    }

    public function getSupportDashboard(): array
    {
        $total = Ticket::count();
        $open = Ticket::where('status', 'OPEN')->count();
        $inProgress = Ticket::where('status', 'IN_PROGRESS')->count();
        $pending = Ticket::where('status', 'PENDING')->count();
        $resolved = Ticket::where('status', 'RESOLVED')->count();
        $closed = Ticket::where('status', 'CLOSED')->count();
        $critical = Ticket::where('priority', 'CRITICAL')
            ->whereNotIn('status', ['RESOLVED', 'CLOSED'])
            ->count();

        $overdue = Ticket::where('resolution_due_at', '<', now())
            ->whereNotIn('status', ['RESOLVED', 'CLOSED'])
            ->count();

        $ticketsByPriority = Ticket::select('priority', DB::raw('count(*) as count'))
            ->groupBy('priority')
            ->pluck('count', 'priority');

        $ticketsByCategory = Ticket::select('category_id', DB::raw('count(*) as count'))
            ->groupBy('category_id')
            ->with('category:id,name')
            ->pluck('count', 'category_id');

        $ticketsByStatus = Ticket::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status');

        $recentTickets = Ticket::orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        return [
            'total' => $total,
            'open' => $open,
            'in_progress' => $inProgress,
            'pending' => $pending,
            'resolved' => $resolved,
            'closed' => $closed,
            'critical' => $critical,
            'overdue' => $overdue,
            'charts' => [
                'by_priority' => $ticketsByPriority,
                'by_category' => $ticketsByCategory,
                'by_status' => $ticketsByStatus,
            ],
            'recent_tickets' => $recentTickets,
        ];
    }

    public function getManagerDashboard(): array
    {
        $dashboard = $this->getSupportDashboard();

        $departmentBreakdown = Ticket::select('department_id', DB::raw('count(*) as count'))
            ->groupBy('department_id')
            ->with('department:id,name')
            ->pluck('count', 'department_id');

        $avgResolutionTime = Ticket::whereNotNull('resolved_at')
            ->selectRaw('AVG(TIMESTAMPDIFF(HOUR, created_at, resolved_at)) as avg_hours')
            ->value('avg_hours');

        $totalResolved = Ticket::whereNotNull('resolved_at')->count();
        $withinSla = Ticket::whereNotNull('resolved_at')
            ->whereColumn('resolved_at', '<=', 'resolution_due_at')
            ->count();

        $slaCompliance = $totalResolved > 0
            ? round(($withinSla / $totalResolved) * 100, 2)
            : 0;

        $dashboard['department_breakdown'] = $departmentBreakdown;
        $dashboard['avg_resolution_time_hours'] = $avgResolutionTime ? round($avgResolutionTime, 2) : 0;
        $dashboard['sla_compliance_percentage'] = $slaCompliance;

        return $dashboard;
    }
}
