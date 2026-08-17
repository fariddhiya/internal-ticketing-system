<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\TicketComment;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Notification;
use Illuminate\Notifications\DatabaseNotification;

class NotificationService
{
    public function sendTicketCreated(Ticket $ticket): void
    {
        $supportUsers = User::whereHas('role', function ($query) {
            $query->whereIn('slug', ['admin', 'support', 'technician']);
        })->where('is_active', true)->get();

        foreach ($supportUsers as $user) {
            $user->notify(new \App\Notifications\TicketCreatedNotification($ticket));
        }
    }

    public function sendTicketAssigned(Ticket $ticket, User $assignee): void
    {
        $assignee->notify(new \App\Notifications\TicketAssignedNotification($ticket));
    }

    public function sendStatusChanged(Ticket $ticket, string $oldStatus): void
    {
        $ticket->requester->notify(
            new \App\Notifications\TicketStatusChangedNotification($ticket, $oldStatus, $ticket->status)
        );
    }

    public function sendCommentAdded(Ticket $ticket, TicketComment $comment): void
    {
        $usersToNotify = collect();

        if ($ticket->requester_id !== $comment->user_id) {
            $usersToNotify->push($ticket->requester);
        }

        if ($ticket->assigned_to && $ticket->assigned_to !== $comment->user_id) {
            $usersToNotify->push($ticket->assignee);
        }

        $usersToNotify->filter()->each(function (User $user) use ($ticket, $comment) {
            $user->notify(new \App\Notifications\CommentAddedNotification($ticket, $comment));
        });
    }

    public function getUnreadNotifications(User $user): Collection
    {
        return $user->unreadNotifications()->get();
    }

    public function markAsRead(User $user, string $notificationId): DatabaseNotification|null
    {
        $notification = $user->notifications()->find($notificationId);

        if ($notification) {
            $notification->markAsRead();
        }

        return $notification;
    }
}
