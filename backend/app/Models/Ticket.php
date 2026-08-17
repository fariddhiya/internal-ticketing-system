<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Ticket extends Model
{
    use HasFactory;

    protected $fillable = [
        'ticket_number',
        'title',
        'description',
        'type',
        'category_id',
        'priority',
        'status',
        'requester_id',
        'department_id',
        'assigned_to',
        'assigned_at',
        'assigned_by',
        'response_due_at',
        'resolution_due_at',
        'resolved_at',
        'closed_at',
    ];

    protected function casts(): array
    {
        return [
            'priority' => 'string',
            'status' => 'string',
            'type' => 'string',
            'assigned_at' => 'datetime',
            'response_due_at' => 'datetime',
            'resolution_due_at' => 'datetime',
            'resolved_at' => 'datetime',
            'closed_at' => 'datetime',
        ];
    }

    protected static function boot(): void
    {
        parent::boot();

        static::creating(function (Ticket $ticket): void {
            $prefix = $ticket->type === 'INCIDENT' ? 'INC' : 'REQ';
            $year = now()->format('Y');

            $lastTicket = static::where('type', $ticket->type)
                ->whereYear('created_at', $year)
                ->latest('id')
                ->first();

            $sequence = $lastTicket
                ? intval(substr($lastTicket->ticket_number, -6)) + 1
                : 1;

            $ticket->ticket_number = sprintf('%s-%s-%06d', $prefix, $year, $sequence);
        });
    }

    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(TicketComment::class);
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(TicketAttachment::class);
    }

    public function histories(): HasMany
    {
        return $this->hasMany(TicketHistory::class);
    }

    public function workLogs(): HasMany
    {
        return $this->hasMany(TicketWorkLog::class);
    }
}
