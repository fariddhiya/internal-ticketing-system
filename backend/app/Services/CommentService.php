<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\TicketComment;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

class CommentService
{
    public function __construct(
        private HistoryService $historyService,
        private NotificationService $notificationService
    ) {}

    public function addComment(Ticket $ticket, array $data, User $user): TicketComment
    {
        $comment = TicketComment::create([
            'ticket_id' => $ticket->id,
            'user_id' => $user->id,
            'message' => $data['message'],
            'is_internal' => $data['is_internal'] ?? false,
        ]);

        $this->historyService->record(
            $ticket,
            'comment_added',
            null,
            $data['message'],
            $user
        );

        if (!($data['is_internal'] ?? false)) {
            $this->notificationService->sendCommentAdded($ticket, $comment);
        }

        return $comment->load('user');
    }

    public function getComments(Ticket $ticket, User $user): Collection
    {
        $query = $ticket->comments()->with('user');

        if ($user->isEmployee()) {
            $query->where('is_internal', false);
        }

        return $query->orderBy('created_at', 'asc')->get();
    }
}
