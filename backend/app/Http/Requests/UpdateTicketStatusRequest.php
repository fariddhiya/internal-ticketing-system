<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTicketStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status' => ['required', 'in:OPEN,ASSIGNED,IN_PROGRESS,PENDING,RESOLVED,CLOSED'],
        ];
    }
}
