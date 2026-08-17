<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SlaConfiguration extends Model
{
    use HasFactory;

    protected $table = 'sla_configurations';

    protected $fillable = [
        'priority',
        'response_hours',
        'resolution_hours',
        'is_business_hours',
    ];

    protected function casts(): array
    {
        return [
            'response_hours' => 'integer',
            'resolution_hours' => 'integer',
            'is_business_hours' => 'boolean',
        ];
    }
}
