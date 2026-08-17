<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\TicketAttachment;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class AttachmentService
{
    public function __construct(
        private HistoryService $historyService
    ) {}

    public function uploadAttachment(Ticket $ticket, UploadedFile $file, User $user): TicketAttachment
    {
        $this->validateFile($file);

        $path = $file->store('attachments', 'public');
        $fileName = $file->getClientOriginalName();

        $attachment = TicketAttachment::create([
            'ticket_id' => $ticket->id,
            'user_id' => $user->id,
            'file_name' => $fileName,
            'file_path' => $path,
            'file_size' => $file->getSize(),
            'mime_type' => $file->getMimeType(),
        ]);

        $this->historyService->record(
            $ticket,
            'attachment_added',
            null,
            $fileName,
            $user
        );

        return $attachment;
    }

    public function deleteAttachment(TicketAttachment $attachment, User $user): bool
    {
        Storage::disk('public')->delete($attachment->file_path);

        $ticket = $attachment->ticket;
        $fileName = $attachment->file_name;

        $deleted = $attachment->delete();

        if ($deleted) {
            $this->historyService->record(
                $ticket,
                'attachment_removed',
                $fileName,
                null,
                $user
            );
        }

        return $deleted;
    }

    public function validateFile(UploadedFile $file): void
    {
        $imageMaxSize = 10 * 1024; // 10MB in KB
        $videoMaxSize = 51200; // 50MB in KB
        $documentMaxSize = 10 * 1024; // 10MB in KB

        $allowedImageMimeTypes = [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/gif',
            'image/webp',
        ];

        $allowedVideoMimeTypes = [
            'video/mp4',
            'video/mpeg',
            'video/quicktime',
            'video/x-msvideo',
            'video/x-ms-wmv',
            'video/webm',
            'video/3gpp',
            'video/x-flv',
        ];

        $allowedDocumentMimeTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain',
            'text/csv',
            'text/x-log',
            'application/zip',
            'application/x-zip-compressed',
        ];

        $mimeType = $file->getMimeType();
        $fileSizeKB = $file->getSize() / 1024;
        $errors = [];

        if (in_array($mimeType, $allowedImageMimeTypes)) {
            $maxSize = $imageMaxSize;
        } elseif (in_array($mimeType, $allowedVideoMimeTypes)) {
            $maxSize = $videoMaxSize;
        } elseif (in_array($mimeType, $allowedDocumentMimeTypes)) {
            $maxSize = $documentMaxSize;
        } else {
            $errors[] = 'File type is not allowed. Allowed types: jpg, jpeg, png, gif, webp, mp4, mpeg, mov, avi, wmv, webm, 3gpp, flv, pdf, doc, docx, txt, csv, log, zip.';
        }

        if (isset($maxSize) && $fileSizeKB > $maxSize) {
            $maxSizeMB = $maxSize / 1024;
            $errors[] = "File size must not exceed {$maxSizeMB}MB.";
        }

        if (!empty($errors)) {
            throw ValidationException::withMessages([
                'file' => $errors,
            ]);
        }
    }
}
