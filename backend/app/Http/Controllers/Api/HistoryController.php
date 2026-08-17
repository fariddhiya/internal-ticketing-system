<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\HistoryResource;
use App\Models\Ticket;
use App\Services\HistoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response as HttpResponse;
use OpenApi\Attributes\Get;
use OpenApi\Attributes\Parameter;
use OpenApi\Attributes\PathParameter;
use OpenApi\Attributes\Response;
use OpenApi\Attributes\Tag;

#[Tag(name: "Histories", description: "Ticket history endpoints")]
class HistoryController extends Controller
{
    public function __construct(
        private HistoryService $historyService
    ) {}

    #[Get(path: '/api/tickets/{ticket}/history', summary: 'List history for a ticket', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'ticket', description: 'ID')], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Ticket history retrieved successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized')])]
    public function index(Ticket $ticket): JsonResponse
    {
        try {
            $this->authorize('view', $ticket);

            $history = $this->historyService->getHistory($ticket);

            return response()->json([
                'success' => true,
                'message' => 'Ticket history retrieved successfully',
                'data' => HistoryResource::collection($history),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve ticket history',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
