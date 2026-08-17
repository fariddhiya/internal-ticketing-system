<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\TicketHistory;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

class HistoryService
{
    public function record(
        Ticket $ticket,
        string $action,
        ?string $oldValue,
        ?string $newValue,
        User $user
    ): TicketHistory {
        return TicketHistory::create([
            'ticket_id' => $ticket->id,
            'user_id' => $user->id,
            'action' => $action,
            'old_value' => $oldValue,
            'new_value' => $newValue,
        ]);
    }

    public function getHistory(Ticket $ticket): Collection
    {
        return $ticket->histories()
            ->with('user')
            ->orderBy('created_at', 'desc')
            ->get();
    }
}
