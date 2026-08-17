<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AttachmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'file_name' => $this->file_name,
            'file_size' => $this->file_size,
            'mime_type' => $this->mime_type,
            'uploaded_by' => $this->user_id,
            'user' => new UserResource($this->whenLoaded('user')),
            'download_url' => '/api/attachments/' . $this->id . '/download',
            'created_at' => $this->created_at,
        ];
    }
}
