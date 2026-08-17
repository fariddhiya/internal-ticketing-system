<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\AttachmentController;
use App\Http\Controllers\Api\WorkLogController;
use App\Http\Controllers\Api\HistoryController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\NotificationController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/auth/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Tickets
    Route::apiResource('tickets', TicketController::class)->except(['update', 'destroy']);
    Route::put('/tickets/{ticket}/status', [TicketController::class, 'updateStatus']);
    Route::post('/tickets/{ticket}/assign', [TicketController::class, 'assign']);
    Route::put('/tickets/{ticket}/priority', [TicketController::class, 'updatePriority']);
    Route::put('/tickets/{ticket}/deadline', [TicketController::class, 'updateDeadline']);
    Route::delete('/tickets/{ticket}', [TicketController::class, 'destroy']);

    // Ticket Comments
    Route::get('/tickets/{ticket}/comments', [CommentController::class, 'index']);
    Route::post('/tickets/{ticket}/comments', [CommentController::class, 'store']);

    // Ticket Attachments
    Route::post('/tickets/{ticket}/attachments', [AttachmentController::class, 'store']);
    Route::get('/attachments/{attachment}/download', [AttachmentController::class, 'download']);
    Route::delete('/attachments/{attachment}', [AttachmentController::class, 'destroy']);

    // Ticket Work Logs
    Route::get('/tickets/{ticket}/work-logs', [WorkLogController::class, 'index']);
    Route::post('/tickets/{ticket}/work-logs', [WorkLogController::class, 'store']);

    // Ticket History
    Route::get('/tickets/{ticket}/history', [HistoryController::class, 'index']);

    // Users
    Route::apiResource('users', UserController::class);

    // Roles
    Route::apiResource('roles', RoleController::class)->only(['index', 'show']);

    // Departments
    Route::apiResource('departments', DepartmentController::class);

    // Categories
    Route::apiResource('categories', CategoryController::class);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::put('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::put('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
});

Route::fallback(function () {
    return response()->json([
        'success' => false,
        'message' => 'Route not found.',
    ], 404);
});
