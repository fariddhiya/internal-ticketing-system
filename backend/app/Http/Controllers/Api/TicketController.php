<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AssignTicketRequest;
use App\Http\Requests\StoreTicketRequest;
use App\Http\Requests\UpdateDeadlineRequest;
use App\Http\Requests\UpdateTicketPriorityRequest;
use App\Http\Requests\UpdateTicketStatusRequest;
use App\Http\Resources\TicketDetailResource;
use App\Http\Resources\TicketResource;
use App\Models\Ticket;
use App\Services\TicketService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Validation\ValidationException;
use OpenApi\Attributes\Delete;
use OpenApi\Attributes\Get;
use OpenApi\Attributes\JsonContent;
use OpenApi\Attributes\Parameter;
use OpenApi\Attributes\PathParameter;
use OpenApi\Attributes\Post;
use OpenApi\Attributes\Property;
use OpenApi\Attributes\Put;
use OpenApi\Attributes\RequestBody;
use OpenApi\Attributes\Response;
use OpenApi\Attributes\Tag;

#[Tag(name: "Tickets", description: "Ticket management endpoints")]
class TicketController extends Controller
{
    public function __construct(
        private TicketService $ticketService
    ) {}

    #[Get(
        path: "/api/tickets",
        summary: "List all tickets",
        tags: ["Tickets"],
        security: [["sanctum" => []]],
        parameters: [
            new Parameter(name: "search", description: "Search tickets", in: "query"),
            new Parameter(name: "status", description: "Filter by status", in: "query"),
            new Parameter(name: "type", description: "Filter by type (INCIDENT or REQUEST)", in: "query"),
            new Parameter(name: "priority", description: "Filter by priority", in: "query"),
            new Parameter(name: "category_id", description: "Filter by category", in: "query"),
            new Parameter(name: "department_id", description: "Filter by department", in: "query"),
            new Parameter(name: "assigned_to", description: "Filter by assignee", in: "query"),
            new Parameter(name: "date_from", description: "Filter from date", in: "query"),
            new Parameter(name: "date_to", description: "Filter to date", in: "query"),
            new Parameter(name: "per_page", description: "Items per page", in: "query")
        ],
        responses: [
            new Response(response: "200", description: "Tickets retrieved successfully")
        ]
    )]
    public function index(Request $request): JsonResponse
    {
        try {
            $this->authorize('viewAny', Ticket::class);

            $filters = $request->only([
                'search', 'status', 'type', 'priority', 'category_id',
                'department_id', 'assigned_to', 'date_from', 'date_to', 'per_page',
            ]);

            $tickets = $this->ticketService->getTickets($filters, $request->user());

            return response()->json([
                'success' => true,
                'message' => 'Tickets retrieved successfully',
                'data' => TicketResource::collection($tickets)->response()->getData(true),
            ], HttpResponse::HTTP_OK);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (ValidationException $e) {
            throw $e;
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve tickets',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Post(
        path: "/api/tickets",
        summary: "Create a new ticket",
        tags: ["Tickets"],
        security: [["sanctum" => []]],
        requestBody: new RequestBody(
            required: true,
            content: new JsonContent(
                required: ["title", "description", "type", "priority", "category_id"],
                properties: [
                    new Property(property: "title", type: "string", example: "Cannot access the system"),
                    new Property(property: "description", type: "string", example: "I cannot login to my account"),
                    new Property(property: "type", type: "string", enum: ["incident", "request"], example: "incident"),
                    new Property(property: "priority", type: "string", enum: ["low", "medium", "high", "critical"], example: "high"),
                    new Property(property: "category_id", type: "integer", example: 1),
                    new Property(property: "department_id", type: "integer", example: 1),
                    new Property(property: "assigned_to", type: "integer", example: 2),
                    new Property(property: "response_due_at", type: "string", format: "datetime", example: "2026-08-15T10:00:00Z"),
                    new Property(property: "resolution_due_at", type: "string", format: "datetime", example: "2026-08-16T10:00:00Z")
                ]
            )
        ),
        responses: [
            new Response(response: "201", description: "Ticket created successfully"),
            new Response(response: "403", description: "Unauthorized"),
            new Response(response: "422", description: "Validation error")
        ]
    )]
    public function store(StoreTicketRequest $request): JsonResponse
    {
        try {
            $this->authorize('create', Ticket::class);

            $ticket = $this->ticketService->createTicket(
                $request->validated(),
                $request->user()
            );

            return response()->json([
                'success' => true,
                'message' => 'Ticket created successfully',
                'data' => new TicketResource($ticket),
            ], HttpResponse::HTTP_CREATED);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (ValidationException $e) {
            throw $e;
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create ticket',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Get(
        path: "/api/tickets/{ticket}",
        summary: "Get ticket details",
        tags: ["Tickets"],
        security: [["sanctum" => []]],
        parameters: [
            new PathParameter(name: "ticket", description: "Ticket ID", required: true)
        ],
        responses: [
            new Response(response: "200", description: "Ticket retrieved successfully"),
            new Response(response: "403", description: "Unauthorized"),
            new Response(response: "404", description: "Ticket not found")
        ]
    )]
    public function show(Ticket $ticket): JsonResponse
    {
        try {
            $this->authorize('view', $ticket);

            $ticket = $this->ticketService->getTicketDetail($ticket);

            return response()->json([
                'success' => true,
                'message' => 'Ticket retrieved successfully',
                'data' => new TicketDetailResource($ticket),
            ], HttpResponse::HTTP_OK);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve ticket',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Put(
        path: "/api/tickets/{ticket}/status",
        summary: "Update ticket status",
        tags: ["Tickets"],
        security: [["sanctum" => []]],
        parameters: [
            new PathParameter(name: "ticket", description: "Ticket ID", required: true)
        ],
        requestBody: new RequestBody(
            required: true,
            content: new JsonContent(
                required: ["status"],
                properties: [
                    new Property(property: "status", type: "string", enum: ["open", "in_progress", "pending", "resolved", "closed"], example: "in_progress")
                ]
            )
        ),
        responses: [
            new Response(response: "200", description: "Ticket status updated successfully"),
            new Response(response: "403", description: "Unauthorized"),
            new Response(response: "422", description: "Validation error")
        ]
    )]
    public function updateStatus(UpdateTicketStatusRequest $request, Ticket $ticket): JsonResponse
    {
        try {
            $this->authorize('changeStatus', $ticket);

            $ticket = $this->ticketService->updateStatus(
                $ticket,
                $request->validated('status'),
                $request->user()
            );

            return response()->json([
                'success' => true,
                'message' => 'Ticket status updated successfully',
                'data' => new TicketResource($ticket),
            ], HttpResponse::HTTP_OK);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (ValidationException $e) {
            throw $e;
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update ticket status',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_UNPROCESSABLE_ENTITY);
        }
    }

    #[Post(
        path: "/api/tickets/{ticket}/assign",
        summary: "Assign ticket to a user",
        tags: ["Tickets"],
        security: [["sanctum" => []]],
        parameters: [
            new PathParameter(name: "ticket", description: "Ticket ID", required: true)
        ],
        requestBody: new RequestBody(
            required: true,
            content: new JsonContent(
                required: ["assigned_to"],
                properties: [
                    new Property(property: "assigned_to", type: "integer", example: 2)
                ]
            )
        ),
        responses: [
            new Response(response: "200", description: "Ticket assigned successfully"),
            new Response(response: "403", description: "Unauthorized"),
            new Response(response: "422", description: "Validation error")
        ]
    )]
    public function assign(AssignTicketRequest $request, Ticket $ticket): JsonResponse
    {
        try {
            $this->authorize('assign', $ticket);

            $ticket = $this->ticketService->assignTicket(
                $ticket,
                $request->validated('assigned_to'),
                $request->user()
            );

            return response()->json([
                'success' => true,
                'message' => 'Ticket assigned successfully',
                'data' => new TicketResource($ticket),
            ], HttpResponse::HTTP_OK);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to assign ticket',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Put(
        path: "/api/tickets/{ticket}/priority",
        summary: "Update ticket priority",
        tags: ["Tickets"],
        security: [["sanctum" => []]],
        parameters: [
            new PathParameter(name: "ticket", description: "Ticket ID", required: true)
        ],
        requestBody: new RequestBody(
            required: true,
            content: new JsonContent(
                required: ["priority"],
                properties: [
                    new Property(property: "priority", type: "string", enum: ["low", "medium", "high", "critical"], example: "high")
                ]
            )
        ),
        responses: [
            new Response(response: "200", description: "Ticket priority updated successfully"),
            new Response(response: "403", description: "Unauthorized"),
            new Response(response: "422", description: "Validation error")
        ]
    )]
    public function updatePriority(UpdateTicketPriorityRequest $request, Ticket $ticket): JsonResponse
    {
        try {
            $this->authorize('changePriority', $ticket);

            $ticket = $this->ticketService->updatePriority(
                $ticket,
                $request->validated('priority'),
                $request->user()
            );

            return response()->json([
                'success' => true,
                'message' => 'Ticket priority updated successfully',
                'data' => new TicketResource($ticket),
            ], HttpResponse::HTTP_OK);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (ValidationException $e) {
            throw $e;
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update ticket priority',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_UNPROCESSABLE_ENTITY);
        }
    }

    #[Put(
        path: "/api/tickets/{ticket}/deadline",
        summary: "Update ticket deadline",
        tags: ["Tickets"],
        security: [["sanctum" => []]],
        parameters: [
            new PathParameter(name: "ticket", description: "Ticket ID", required: true)
        ],
        requestBody: new RequestBody(
            required: true,
            content: new JsonContent(
                properties: [
                    new Property(property: "response_due_at", type: "string", format: "datetime", example: "2026-08-15T10:00:00Z"),
                    new Property(property: "resolution_due_at", type: "string", format: "datetime", example: "2026-08-16T10:00:00Z")
                ]
            )
        ),
        responses: [
            new Response(response: "200", description: "Ticket deadline updated successfully"),
            new Response(response: "403", description: "Unauthorized"),
            new Response(response: "422", description: "Validation error")
        ]
    )]
    public function updateDeadline(UpdateDeadlineRequest $request, Ticket $ticket): JsonResponse
    {
        try {
            $this->authorize('updateDeadline', $ticket);

            $ticket = $this->ticketService->updateDeadline(
                $ticket,
                $request->validated(),
                $request->user()
            );

            return response()->json([
                'success' => true,
                'message' => 'Ticket deadline updated successfully',
                'data' => new TicketResource($ticket),
            ], HttpResponse::HTTP_OK);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (ValidationException $e) {
            throw $e;
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update ticket deadline',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Delete(
        path: "/api/tickets/{ticket}",
        summary: "Delete a ticket",
        tags: ["Tickets"],
        security: [["sanctum" => []]],
        parameters: [
            new PathParameter(name: "ticket", description: "Ticket ID", required: true)
        ],
        responses: [
            new Response(response: "200", description: "Ticket deleted successfully"),
            new Response(response: "403", description: "Unauthorized"),
            new Response(response: "404", description: "Ticket not found")
        ]
    )]
    public function destroy(Ticket $ticket): JsonResponse
    {
        try {
            $this->authorize('delete', $ticket);

            $ticket->delete();

            return response()->json([
                'success' => true,
                'message' => 'Ticket deleted successfully',
                'data' => null,
            ], HttpResponse::HTTP_OK);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete ticket',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}