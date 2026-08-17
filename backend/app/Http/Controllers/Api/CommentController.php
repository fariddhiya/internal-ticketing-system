<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCommentRequest;
use App\Http\Resources\CommentResource;
use App\Models\Ticket;
use App\Services\CommentService;
use Illuminate\Auth\Access\AuthorizationException;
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

#[Tag(name: "Comments", description: "Ticket comment endpoints")]
class CommentController extends Controller
{
    public function __construct(
        private CommentService $commentService
    ) {}

    #[Get(path: '/api/tickets/{ticket}/comments', summary: 'List comments for a ticket', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'ticket', description: 'ID')], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Comments retrieved successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized')])]
    public function index(Ticket $ticket): JsonResponse
    {
        try {
            $this->authorize('addComment', $ticket);

            $comments = $this->commentService->getComments($ticket, request()->user());

            return response()->json([
                'success' => true,
                'message' => 'Comments retrieved successfully',
                'data' => CommentResource::collection($comments),
            ], HttpResponse::HTTP_OK);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve comments',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Post(path: '/api/tickets/{ticket}/comments', summary: 'Add a comment to a ticket', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'ticket', description: 'ID')], requestBody: new RequestBody(required: true, content: new JsonContent(required: ['message'], properties: [new Property(property: 'message', type: 'string', example: 'This is a comment on the ticket'), new Property(property: 'is_internal', type: 'boolean', example: false)])), responses: [new Response(response: HttpResponse::HTTP_CREATED, description: 'Comment added successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_UNPROCESSABLE_ENTITY, description: 'Validation error')])]
    public function store(StoreCommentRequest $request, Ticket $ticket): JsonResponse
    {
        try {
            $this->authorize('addComment', $ticket);

            $comment = $this->commentService->addComment(
                $ticket,
                $request->validated(),
                $request->user()
            );

            return response()->json([
                'success' => true,
                'message' => 'Comment added successfully',
                'data' => new CommentResource($comment),
            ], HttpResponse::HTTP_CREATED);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to add comment',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
