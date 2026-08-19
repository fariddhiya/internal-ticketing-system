<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\User;
use App\Models\Category;
use App\Models\Department;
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

        $overdue = Ticket::whereNotNull('resolution_due_at')
            ->where('resolution_due_at', '<', now())
            ->whereNotIn('status', ['RESOLVED', 'CLOSED'])
            ->count();

        $ticketsByPriority = Ticket::select('priority', DB::raw('count(*) as count'))
            ->groupBy('priority')
            ->pluck('count', 'priority')
            ->toArray();

        $ticketsByCategoryRaw = Ticket::select('category_id', DB::raw('count(*) as count'))
            ->groupBy('category_id')
            ->get();

        $categories = Category::whereIn('id', $ticketsByCategoryRaw->pluck('category_id'))->get()->pluck('name', 'id');
        $ticketsByCategory = [];
        foreach ($ticketsByCategoryRaw as $item) {
            $categoryName = $categories[$item->category_id] ?? 'Unknown';
            $ticketsByCategory[strtolower($categoryName)] = $item->count;
        }

        $ticketsByStatus = Ticket::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();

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

        $departmentBreakdownRaw = Ticket::select('department_id', DB::raw('count(*) as count'))
            ->groupBy('department_id')
            ->get();

        $departments = Department::whereIn('id', $departmentBreakdownRaw->pluck('department_id'))->get()->pluck('name', 'id');
        $departmentBreakdown = [];
        foreach ($departmentBreakdownRaw as $item) {
            $deptName = $departments[$item->department_id] ?? 'Unknown';
            $departmentBreakdown[strtolower($deptName)] = $item->count;
        }

        $resolvedTickets = Ticket::whereNotNull('resolved_at')
            ->select('created_at', 'resolved_at', 'resolution_due_at')
            ->get();

        $avgResolutionTime = $resolvedTickets->avg(function ($ticket) {
            return $ticket->created_at->diffInHours($ticket->resolved_at);
        });

        $totalResolved = $resolvedTickets->count();
        $withinSla = $resolvedTickets->where(function ($ticket) {
            return $ticket->resolved_at <= $ticket->resolution_due_at;
        })->count();

        $slaCompliance = $totalResolved > 0
            ? round(($withinSla / $totalResolved) * 100, 2)
            : 0;

        $dashboard['department_breakdown'] = $departmentBreakdown;
        $dashboard['avg_resolution_time_hours'] = $avgResolutionTime ? round($avgResolutionTime, 2) : 0;
        $dashboard['sla_compliance_percentage'] = $slaCompliance;

        return $dashboard;
    }
}
