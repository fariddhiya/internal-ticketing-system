<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\DashboardResource;
use App\Services\DashboardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use OpenApi\Attributes\Get;
use OpenApi\Attributes\Response as OAResponse;
use OpenApi\Attributes\Tag;

#[Tag(name: "Dashboard", description: "Dashboard endpoints")]
class DashboardController extends Controller
{
    public function __construct(
        private DashboardService $dashboardService
    ) {}

    #[Get(path: '/api/dashboard', summary: 'Get dashboard data', security: [['sanctum' => []]], responses: [new OAResponse(response: HttpResponse::HTTP_OK, description: 'Dashboard data retrieved successfully'), new OAResponse(response: HttpResponse::HTTP_FORBIDDEN, description: 'Unauthorized')])]
    public function index(Request $request): JsonResponse
    {
        try {
            $user = $request->user();

            if ($user->isAdmin() || $user->isManager()) {
                $data = $this->dashboardService->getManagerDashboard();
            } elseif ($user->isSupport() || $user->isTechnician()) {
                $data = $this->dashboardService->getSupportDashboard();
            } else {
                $data = $this->dashboardService->getEmployeeDashboard($user);
            }

            return response()->json([
                'success' => true,
                'message' => 'Dashboard data retrieved successfully',
                'data' => new DashboardResource($data),
            ], HttpResponse::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve dashboard data',
                'errors' => ['general' => [$e->getMessage()]],
            ], HttpResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
