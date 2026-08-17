<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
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

#[Tag(name: "Categories", description: "Category management endpoints")]
class CategoryController extends Controller
{
    #[Get(path: '/api/categories', summary: 'List all categories', security: [['sanctum' => []]], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Categories retrieved successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized')])]
    public function index(): JsonResponse
    {
        try {
            $this->authorize('viewAny', Category::class);

            $categories = Category::all();

            return response()->json([
                'success' => true,
                'message' => 'Categories retrieved successfully',
                'data' => CategoryResource::collection($categories),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve categories',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Post(path: '/api/categories', summary: 'Create a new category', security: [['sanctum' => []]], requestBody: new RequestBody(required: true, content: new JsonContent(required: ['name', 'slug'], properties: [new Property(property: 'name', type: 'string', example: 'Hardware'), new Property(property: 'slug', type: 'string', example: 'hardware'), new Property(property: 'description', type: 'string', example: 'Hardware related issues')])), responses: [new Response(response: HttpResponse::HTTP_CREATED, description: 'Category created successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_UNPROCESSABLE_ENTITY, description: 'Validation error')])]
    public function store(StoreCategoryRequest $request): JsonResponse
    {
        try {
            $this->authorize('create', Category::class);

            $category = Category::create($request->validated());

            return response()->json([
                'success' => true,
                'message' => 'Category created successfully',
                'data' => new CategoryResource($category),
            ], HttpResponse::HTTP_CREATED);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create category',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Get(path: '/api/categories/{category}', summary: 'Get category details', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'category', description: 'ID')], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Category retrieved successfully'), new Response(response: HttpResponse::HTTP_NOT_FOUND, description: 'Category not found')])]
    public function show(Category $category): JsonResponse
    {
        try {
            $this->authorize('viewAny', Category::class);

            return response()->json([
                'success' => true,
                'message' => 'Category retrieved successfully',
                'data' => new CategoryResource($category),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve category',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Put(path: '/api/categories/{category}', summary: 'Update a category', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'category', description: 'ID')], requestBody: new RequestBody(required: true, content: new JsonContent(properties: [new Property(property: 'name', type: 'string', example: 'Hardware'), new Property(property: 'slug', type: 'string', example: 'hardware'), new Property(property: 'description', type: 'string', example: 'Hardware related issues')])), responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Category updated successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_NOT_FOUND, description: 'Category not found'), new Response(response: HttpResponse::HTTP_UNPROCESSABLE_ENTITY, description: 'Validation error')])]
    public function update(UpdateCategoryRequest $request, Category $category): JsonResponse
    {
        try {
            $this->authorize('update', $category);

            $category->update($request->validated());

            return response()->json([
                'success' => true,
                'message' => 'Category updated successfully',
                'data' => new CategoryResource($category),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update category',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Delete(path: '/api/categories/{category}', summary: 'Delete a category', security: [['sanctum' => []]], parameters: [new PathParameter(name: 'category', description: 'ID')], responses: [new Response(response: HttpResponse::HTTP_OK, description: 'Category deleted successfully'), new Response(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized'), new Response(response: HttpResponse::HTTP_NOT_FOUND, description: 'Category not found')])]
    public function destroy(Category $category): JsonResponse
    {
        try {
            $this->authorize('delete', $category);

            $category->delete();

            return response()->json([
                'success' => true,
                'message' => 'Category deleted successfully',
                'data' => null,
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete category',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
