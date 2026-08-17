<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AttachmentResource;
use App\Models\Ticket;
use App\Models\TicketAttachment;
use App\Services\AttachmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Storage;
use OpenApi\Attributes\Get;
use OpenApi\Attributes\Post;
use OpenApi\Attributes\Delete;
use OpenApi\Attributes\Parameter;
use OpenApi\Attributes\PathParameter;
use OpenApi\Attributes\Response;
use OpenApi\Attributes\RequestBody;
use OpenApi\Attributes\MediaType;
use OpenApi\Attributes\Schema;
use OpenApi\Attributes\Tag;

#[Tag(name: "Attachments", description: "Ticket attachment endpoints")]
class AttachmentController extends Controller
{
    public function __construct(
        private AttachmentService $attachmentService
    ) {}

    #[Post(path: '/api/tickets/{ticket}/attachments', summary: 'Upload an attachment to a ticket', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'ticket', description: 'ID')], requestBody: new RequestBody(required: true, description: 'File upload (multipart/form-data, max 50MB)'), responses: [new Response(response: HttpResponse::HTTP_CREATED, description: 'Attachment uploaded successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_UNPROCESSABLE_ENTITY, description: 'Validation error')])]
    public function store(Request $request, Ticket $ticket): JsonResponse
    {
        try {
            $this->authorize('uploadAttachment', $ticket);

            $request->validate([
                'file' => ['required', 'file', 'max:51200'],
            ]);

            $attachment = $this->attachmentService->uploadAttachment(
                $ticket,
                $request->file('file'),
                $request->user()
            );

            return response()->json([
                'success' => true,
                'message' => 'Attachment uploaded successfully',
                'data' => new AttachmentResource($attachment),
            ], HttpResponse::HTTP_CREATED);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors(),
            ], HttpResponse::HTTP_UNPROCESSABLE_ENTITY);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to upload attachment',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Get(path: '/api/attachments/{attachment}/download', summary: 'Download an attachment', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'attachment', description: 'ID')], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'File downloaded successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_NOT_FOUND, description: 'File not found')])]
    public function download(TicketAttachment $attachment)
    {
        try {
            $this->authorize('uploadAttachment', $attachment->ticket);

            $path = $attachment->file_path;

            if (!Storage::disk('public')->exists($path)) {
                return response()->json([
                    'success' => false,
                    'message' => 'File not found',
                ], HttpResponse::HTTP_NOT_FOUND);
            }

            return Storage::disk('public')->download($path, $attachment->file_name);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to download attachment',
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Delete(path: '/api/attachments/{attachment}', summary: 'Delete an attachment', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'attachment', description: 'ID')], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Attachment deleted successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_NOT_FOUND, description: 'Attachment not found')])]
    public function destroy(TicketAttachment $attachment): JsonResponse
    {
        try {
            $this->authorize('delete', $attachment->ticket);

            $this->attachmentService->deleteAttachment($attachment, request()->user());

            return response()->json([
                'success' => true,
                'message' => 'Attachment deleted successfully',
                'data' => null,
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete attachment',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
