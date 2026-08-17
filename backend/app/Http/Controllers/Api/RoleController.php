<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\RoleResource;
use App\Models\Role;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response as HttpResponse;
use OpenApi\Attributes\Get;
use OpenApi\Attributes\Parameter;
use OpenApi\Attributes\PathParameter;
use OpenApi\Attributes\Response;
use OpenApi\Attributes\Tag;

#[Tag(name: "Roles", description: "Role management endpoints")]
class RoleController extends Controller
{
    #[Get(path: '/api/roles', summary: 'List all roles', security: [['sanctum' => []]], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Roles retrieved successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized')])]
    public function index(): JsonResponse
    {
        try {
            $roles = Role::all();

            return response()->json([
                'success' => true,
                'message' => 'Roles retrieved successfully',
                'data' => RoleResource::collection($roles),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve roles',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Get(path: '/api/roles/{role}', summary: 'Get role details', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'role', description: 'ID')], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Role retrieved successfully'), new Response(response: HttpResponse::HTTP_NOT_FOUND, description: 'Role not found')])]
    public function show(Role $role): JsonResponse
    {
        try {
            return response()->json([
                'success' => true,
                'message' => 'Role retrieved successfully',
                'data' => new RoleResource($role),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve role',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
