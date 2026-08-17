<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'type' => ['required', 'in:INCIDENT,REQUEST'],
            'category_id' => ['required', 'exists:categories,id'],
            'priority' => ['required', 'in:LOW,MEDIUM,HIGH,CRITICAL'],
            'response_due_at' => ['nullable', 'date', 'after:now'],
            'resolution_due_at' => ['nullable', 'date', 'after:response_due_at'],
        ];
    }
}
