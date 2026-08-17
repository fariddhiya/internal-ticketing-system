<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use OpenApi\Attributes\Get;
use OpenApi\Attributes\Post;
use OpenApi\Attributes\Put;
use OpenApi\Attributes\Delete;
use OpenApi\Attributes\Parameter;
use OpenApi\Attributes\PathParameter;
use OpenApi\Attributes\Response;
use OpenApi\Attributes\RequestBody;
use OpenApi\Attributes\JsonContent;
use OpenApi\Attributes\Property;
use OpenApi\Attributes\Tag;

#[Tag(name: "Users", description: "User management endpoints")]
class UserController extends Controller
{
    #[Get(path: '/api/users', summary: 'List all users', security: [['sanctum' => []]], parameters: [new Parameter(name: 'search', in: 'query'), new Parameter(name: 'per_page', in: 'query')], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Users retrieved successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized')])]
    public function index(Request $request): JsonResponse
    {
        try {
            $this->authorize('viewAny', User::class);

            $query = User::with(['role', 'department']);

            if ($search = $request->input('search')) {
                $query->where(function (Builder $q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%");
                });
            }

            $perPage = $request->input('per_page', 15);
            $users = $query->orderBy('created_at', 'desc')->paginate($perPage);

            return response()->json([
                'success' => true,
                'message' => 'Users retrieved successfully',
                'data' => UserResource::collection($users)->response()->getData(true),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve users',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Post(path: '/api/users', summary: 'Create a new user', security: [['sanctum' => []]], requestBody: new RequestBody(required: true, content: new JsonContent(required: ['name', 'email', 'password', 'role_id'], properties: [new Property(property: 'name', type: 'string', example: 'John Doe'), new Property(property: 'email', type: 'string', format: 'email', example: 'john@example.com'), new Property(property: 'password', type: 'string', example: 'password123'), new Property(property: 'role_id', type: 'integer', example: 1), new Property(property: 'department_id', type: 'integer', example: 1), new Property(property: 'is_active', type: 'boolean', example: true)])), responses: [new Response(response: HttpResponse::HTTP_CREATED, description: 'User created successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_UNPROCESSABLE_ENTITY, description: 'Validation error')])]
    public function store(StoreUserRequest $request): JsonResponse
    {
        try {
            $this->authorize('create', User::class);

            $data = $request->validated();
            $data['password'] = bcrypt($data['password']);

            $user = User::create($data);
            $user->load(['role', 'department']);

            return response()->json([
                'success' => true,
                'message' => 'User created successfully',
                'data' => new UserResource($user),
            ], HttpResponse::HTTP_CREATED);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create user',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Get(path: '/api/users/{user}', summary: 'Get user details', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'user', description: 'ID')], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'User retrieved successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_NOT_FOUND, description: 'User not found')])]
    public function show(User $user): JsonResponse
    {
        try {
            $this->authorize('view', $user);

            $user->load(['role', 'department']);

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

    #[Put(path: '/api/users/{user}', summary: 'Update a user', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'user', description: 'ID')], requestBody: new RequestBody(required: true, content: new JsonContent(properties: [new Property(property: 'name', type: 'string', example: 'John Doe'), new Property(property: 'email', type: 'string', format: 'email', example: 'john@example.com'), new Property(property: 'password', type: 'string', example: 'password123'), new Property(property: 'role_id', type: 'integer', example: 1), new Property(property: 'department_id', type: 'integer', example: 1), new Property(property: 'is_active', type: 'boolean', example: true)])), responses: [new Response(response: HttpResponse::HTTP_OK, description: 'User updated successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_NOT_FOUND, description: 'User not found'), new Response(response: HttpResponse::HTTP_UNPROCESSABLE_ENTITY, description: 'Validation error')])]
    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        try {
            $this->authorize('update', $user);

            $data = $request->validated();

            if (isset($data['password'])) {
                $data['password'] = bcrypt($data['password']);
            } else {
                unset($data['password']);
            }

            $user->update($data);
            $user->load(['role', 'department']);

            return response()->json([
                'success' => true,
                'message' => 'User updated successfully',
                'data' => new UserResource($user),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update user',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Delete(path: '/api/users/{user}', summary: 'Delete a user', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'user', description: 'ID')], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'User deleted successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_NOT_FOUND, description: 'User not found')])]
    public function destroy(User $user): JsonResponse
    {
        try {
            $this->authorize('delete', $user);

            $user->delete();

            return response()->json([
                'success' => true,
                'message' => 'User deleted successfully',
                'data' => null,
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete user',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
