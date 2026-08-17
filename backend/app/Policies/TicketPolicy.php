<?php

namespace App\Policies;

use App\Models\Ticket;
use App\Models\User;

class TicketPolicy
{
    public function viewAny(User $user): bool
    {
        if ($user->isAdmin() || $user->isSupport() || $user->isManager() || $user->isTechnician()) {
            return true;
        }

        return false;
    }

    public function view(User $user, Ticket $ticket): bool
    {
        if ($user->isAdmin() || $user->isSupport() || $user->isManager()) {
            return true;
        }

        if ($user->isTechnician() && $ticket->assigned_to === $user->id) {
            return true;
        }

        if ($user->isEmployee() && $ticket->requester_id === $user->id) {
            return true;
        }

        return false;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Ticket $ticket): bool
    {
        if ($user->isAdmin() || $user->isSupport()) {
            return true;
        }

        if ($user->isTechnician() && $ticket->assigned_to === $user->id) {
            return true;
        }

        return false;
    }

    public function assign(User $user, Ticket $ticket): bool
    {
        return $user->isAdmin() || $user->isSupport();
    }

    public function changeStatus(User $user, Ticket $ticket): bool
    {
        if ($user->isAdmin() || $user->isSupport()) {
            return true;
        }

        if ($user->isTechnician() && $ticket->assigned_to === $user->id) {
            return true;
        }

        return false;
    }

    public function changePriority(User $user, Ticket $ticket): bool
    {
        return $user->isAdmin() || $user->isSupport();
    }

    public function updateDeadline(User $user, Ticket $ticket): bool
    {
        return $user->isAdmin() || $user->isSupport();
    }

    public function addComment(User $user, Ticket $ticket): bool
    {
        return $this->view($user, $ticket);
    }

    public function uploadAttachment(User $user, Ticket $ticket): bool
    {
        return $this->view($user, $ticket);
    }

    public function delete(User $user, Ticket $ticket): bool
    {
        return $user->isAdmin();
    }

    public function resolve(User $user, Ticket $ticket): bool
    {
        if ($user->isAdmin() || $user->isSupport()) {
            return true;
        }

        if ($user->isTechnician() && $ticket->assigned_to === $user->id) {
            return true;
        }

        return false;
    }

    public function close(User $user, Ticket $ticket): bool
    {
        if ($user->isAdmin() || $user->isSupport()) {
            return true;
        }

        if ($user->isEmployee() && $ticket->requester_id === $user->id && $ticket->status === 'RESOLVED') {
            return true;
        }

        return false;
    }
}
