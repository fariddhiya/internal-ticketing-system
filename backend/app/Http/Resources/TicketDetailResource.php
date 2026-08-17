<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class TicketDetailResource extends TicketResource
{
    public function toArray(Request $request): array
    {
        return array_merge(parent::toArray($request), [
            'comments' => CommentResource::collection($this->whenLoaded('comments')),
            'attachments' => AttachmentResource::collection($this->whenLoaded('attachments')),
            'histories' => HistoryResource::collection($this->whenLoaded('histories')),
            'work_logs' => WorkLogResource::collection($this->whenLoaded('work_logs')),
        ]);
    }
}
