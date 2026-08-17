<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Resources\UserResource;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use OpenApi\Attributes\Get;
use OpenApi\Attributes\JsonContent;
use OpenApi\Attributes\Parameter;
use OpenApi\Attributes\PathItem;
use OpenApi\Attributes\Post;
use OpenApi\Attributes\Property;
use OpenApi\Attributes\RequestBody;
use OpenApi\Attributes\Response;
use OpenApi\Attributes\SecurityScheme;
use OpenApi\Attributes\Tag;

#[Tag(name: "Authentication", description: "Authentication endpoints")]
class AuthController extends Controller
{
    public function __construct(
        private AuthService $authService
    ) {}

    #[Post(
        path: "/api/auth/login",
        summary: "Login user",
        tags: ["Authentication"],
        requestBody: new RequestBody(
            required: true,
            content: new JsonContent(
                required: ["email", "password"],
                properties: [
                    new Property(property: "email", type: "string", format: "email", example: "admin@helpdesk.com"),
                    new Property(property: "password", type: "string", example: "password")
                ]
            )
        ),
        responses: [
            new Response(response: "200", description: "Login successful"),
            new Response(response: "401", description: "Login failed")
        ]
    )]
    public function login(LoginRequest $request): JsonResponse
    {
        try {
            $result = $this->authService->login($request->validated());

            return response()->json([
                'success' => true,
                'message' => 'Login successful',
                'data' => [
                    'user' => new UserResource($result['user']),
                    'token' => $result['token'],
                ],
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Login failed',
                'errors' => ['email' => [$e->getMessage()]],
            ], HttpResponse::HTTP_UNAUTHORIZED);
        }
    }

    #[Post(
        path: "/api/auth/logout",
        summary: "Logout user",
        tags: ["Authentication"],
        security: [["sanctum" => []]],
        responses: [
            new Response(response: "200", description: "Logged out successfully"),
            new Response(response: "500", description: "Logout failed")
        ]
    )]
    public function logout(Request $request): JsonResponse
    {
        try {
            $this->authService->logout($request->user());

            return response()->json([
                'success' => true,
                'message' => 'Logged out successfully',
                'data' => null,
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Logout failed',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Get(
        path: "/api/auth/me",
        summary: "Get current user",
        tags: ["Authentication"],
        security: [["sanctum" => []]],
        responses: [
            new Response(response: "200", description: "User retrieved successfully"),
            new Response(response: "500", description: "Failed to retrieve user")
        ]
    )]
    public function me(Request $request): JsonResponse
    {
        try {
            $user = $this->authService->me($request->user());

            return response()->json([
                'success' => true,
                'message' => 'User retrieved successfully',
                'data' => new UserResource($user),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve user',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}