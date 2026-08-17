<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateDeadlineRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'response_due_at' => ['nullable', 'date', 'after:now'],
            'resolution_due_at' => ['nullable', 'date', 'after:response_due_at'],
        ];
    }
}
