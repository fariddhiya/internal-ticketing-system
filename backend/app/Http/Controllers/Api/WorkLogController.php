<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreWorkLogRequest;
use App\Http\Resources\WorkLogResource;
use App\Models\Ticket;
use App\Services\WorkLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response as HttpResponse;
use OpenApi\Attributes\Get;
use OpenApi\Attributes\Post;
use OpenApi\Attributes\Parameter;
use OpenApi\Attributes\PathParameter;
use OpenApi\Attributes\Response;
use OpenApi\Attributes\RequestBody;
use OpenApi\Attributes\JsonContent;
use OpenApi\Attributes\Property;
use OpenApi\Attributes\Tag;

#[Tag(name: "Work Logs", description: "Ticket work log endpoints")]
class WorkLogController extends Controller
{
    public function __construct(
        private WorkLogService $workLogService
    ) {}

    #[Get(path: '/api/tickets/{ticket}/work-logs', summary: 'List work logs for a ticket', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'ticket', description: 'ID')], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Work logs retrieved successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized')])]
    public function index(Ticket $ticket): JsonResponse
    {
        try {
            $this->authorize('view', $ticket);

            $workLogs = $this->workLogService->getWorkLogs($ticket);

            return response()->json([
                'success' => true,
                'message' => 'Work logs retrieved successfully',
                'data' => WorkLogResource::collection($workLogs),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve work logs',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Post(path: '/api/tickets/{ticket}/work-logs', summary: 'Add a work log to a ticket', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'ticket', description: 'ID')], requestBody: new RequestBody(required: true, content: new JsonContent(required: ['description', 'started_at'], properties: [new Property(property: 'description', type: 'string', example: 'Fixed the login issue'), new Property(property: 'started_at', type: 'string', format: 'datetime', example: '2026-08-14T09:00:00Z'), new Property(property: 'ended_at', type: 'string', format: 'datetime', example: '2026-08-14T12:00:00Z')])), responses: [new Response(response: HttpResponse::HTTP_CREATED, description: 'Work log added successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_UNPROCESSABLE_ENTITY, description: 'Validation error')])]
    public function store(StoreWorkLogRequest $request, Ticket $ticket): JsonResponse
    {
        try {
            $this->authorize('update', $ticket);

            $workLog = $this->workLogService->addWorkLog(
                $ticket,
                $request->validated(),
                $request->user()
            );

            return response()->json([
                'success' => true,
                'message' => 'Work log added successfully',
                'data' => new WorkLogResource($workLog),
            ], HttpResponse::HTTP_CREATED);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to add work log',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
