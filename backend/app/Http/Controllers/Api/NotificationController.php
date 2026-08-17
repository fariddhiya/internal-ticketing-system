<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\NotificationResource;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use OpenApi\Attributes\Get;
use OpenApi\Attributes\Put;
use OpenApi\Attributes\Parameter;
use OpenApi\Attributes\PathParameter;
use OpenApi\Attributes\Response;
use OpenApi\Attributes\Tag;

#[Tag(name: "Notifications", description: "Notification endpoints")]
class NotificationController extends Controller
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    #[Get(path: '/api/notifications', summary: 'List unread notifications', security: [['sanctum' => []]], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Notifications retrieved successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized')])]
    public function index(Request $request): JsonResponse
    {
        try {
            $notifications = $this->notificationService->getUnreadNotifications($request->user());

            return response()->json([
                'success' => true,
                'message' => 'Notifications retrieved successfully',
                'data' => NotificationResource::collection($notifications),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve notifications',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Put(path: '/api/notifications/{id}/read', summary: 'Mark a notification as read', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'id', description: 'ID')], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Notification marked as read'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_NOT_FOUND, description: 'Notification not found')])]
    public function markAsRead(Request $request, string $id): JsonResponse
    {
        try {
            $notification = $this->notificationService->markAsRead($request->user(), $id);

            if (!$notification) {
                return response()->json([
                    'success' => false,
                    'message' => 'Notification not found',
                    'errors' => ['id' => ['Notification not found']],
                ], HttpResponse::HTTP_NOT_FOUND);
            }

            return response()->json([
                'success' => true,
                'message' => 'Notification marked as read',
                'data' => new NotificationResource($notification),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to mark notification as read',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Put(path: '/api/notifications/read-all', summary: 'Mark all notifications as read', security: [['sanctum' => []]], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'All notifications marked as read'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized')])]
    public function markAllAsRead(Request $request): JsonResponse
    {
        try {
            $request->user()->unreadNotifications()->update(['read_at' => now()]);

            return response()->json([
                'success' => true,
                'message' => 'All notifications marked as read',
                'data' => null,
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to mark notifications as read',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
