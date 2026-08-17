<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDepartmentRequest;
use App\Http\Requests\UpdateDepartmentRequest;
use App\Http\Resources\DepartmentResource;
use App\Models\Department;
use Illuminate\Http\JsonResponse;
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

#[Tag(name: "Departments", description: "Department management endpoints")]
class DepartmentController extends Controller
{
    #[Get(path: '/api/departments', summary: 'List all departments', security: [['sanctum' => []]], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Departments retrieved successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized')])]
    public function index(): JsonResponse
    {
        try {
            $this->authorize('viewAny', Department::class);

            $departments = Department::all();

            return response()->json([
                'success' => true,
                'message' => 'Departments retrieved successfully',
                'data' => DepartmentResource::collection($departments),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve departments',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Post(path: '/api/departments', summary: 'Create a new department', security: [['sanctum' => []]], requestBody: new RequestBody(required: true, content: new JsonContent(required: ['name'], properties: [new Property(property: 'name', type: 'string', example: 'IT Support'), new Property(property: 'description', type: 'string', example: 'Technical support department')])), responses: [new Response(response: HttpResponse::HTTP_CREATED, description: 'Department created successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_UNPROCESSABLE_ENTITY, description: 'Validation error')])]
    public function store(StoreDepartmentRequest $request): JsonResponse
    {
        try {
            $this->authorize('create', Department::class);

            $department = Department::create($request->validated());

            return response()->json([
                'success' => true,
                'message' => 'Department created successfully',
                'data' => new DepartmentResource($department),
            ], HttpResponse::HTTP_CREATED);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create department',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Get(path: '/api/departments/{department}', summary: 'Get department details', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'department', description: 'ID')], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Department retrieved successfully'), new Response(response: HttpResponse::HTTP_NOT_FOUND, description: 'Department not found')])]
    public function show(Department $department): JsonResponse
    {
        try {
            $this->authorize('viewAny', Department::class);

            return response()->json([
                'success' => true,
                'message' => 'Department retrieved successfully',
                'data' => new DepartmentResource($department),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve department',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Put(path: '/api/departments/{department}', summary: 'Update a department', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'department', description: 'ID')], requestBody: new RequestBody(required: true, content: new JsonContent(properties: [new Property(property: 'name', type: 'string', example: 'IT Support'), new Property(property: 'description', type: 'string', example: 'Technical support department')])), responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Department updated successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_NOT_FOUND, description: 'Department not found'), new Response(response: HttpResponse::HTTP_UNPROCESSABLE_ENTITY, description: 'Validation error')])]
    public function update(UpdateDepartmentRequest $request, Department $department): JsonResponse
    {
        try {
            $this->authorize('update', $department);

            $department->update($request->validated());

            return response()->json([
                'success' => true,
                'message' => 'Department updated successfully',
                'data' => new DepartmentResource($department),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update department',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Delete(path: '/api/departments/{department}', summary: 'Delete a department', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'department', description: 'ID')], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Department deleted successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_NOT_FOUND, description: 'Department not found')])]
    public function destroy(Department $department): JsonResponse
    {
        try {
            $this->authorize('delete', $department);

            $department->delete();

            return response()->json([
                'success' => true,
                'message' => 'Department deleted successfully',
                'data' => null,
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete department',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
