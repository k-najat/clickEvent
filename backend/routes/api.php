<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\GeminiController;
use App\Http\Controllers\RecommendationController;

use App\Http\Controllers\AdminController;
use App\Http\Controllers\LoyaltyCardController;
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);
Route::get('/events',       [EventController::class, 'index']);
Route::get('/events/{id}',  [EventController::class, 'show']);

// ─── Routes protégées ────────────────────────────────────────────────────────
Route::middleware('auth.api')->group(function () {

    Route::get('/me',      [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Réservations (client)
    Route::get('/reservations',             [ReservationController::class, 'index']);
    Route::post('/reservations',            [ReservationController::class, 'store']);
    Route::delete('/reservations/{id}/cancel', [ReservationController::class, 'cancel']);
    Route::get('/reservations/{id}/ticket', [ReservationController::class, 'downloadTicket']);
    Route::get('/loyalty/status',           [ReservationController::class, 'loyaltyStatus']);
    Route::get('/loyalty/card/download',    [LoyaltyCardController::class, 'downloadCard']);

    // Recommendations & Notifications
    Route::get('/recommendations',              [RecommendationController::class, 'recommendations']);
    Route::get('/notifications',                [RecommendationController::class, 'notifications']);
    Route::post('/notifications/read-all',      [RecommendationController::class, 'markAllRead']);
    Route::post('/notifications/{id}/read',     [RecommendationController::class, 'markRead']);

    // Avis
    Route::post('/reviews',        [ReviewController::class, 'store']);
    Route::delete('/reviews/{id}', [ReviewController::class, 'destroy']);

    // ─── Routes admin ─────────────────────────────────────────────────────────
    Route::middleware('admin')->group(function () {

        // Events CRUD
        Route::post('/events',       [EventController::class, 'store']);
        Route::post('/events/{id}',  [EventController::class, 'update']);
        Route::put('/events/{id}',   [EventController::class, 'update']);
        Route::patch('/events/{id}', [EventController::class, 'update']);
        Route::delete('/events/{id}',[EventController::class, 'destroy']);

        // Stats
        Route::get('/admin/stats',   [DashboardController::class, 'stats']);

        // Users management
        Route::get('/admin/users',          [AdminController::class, 'users']);
        Route::delete('/admin/users/{id}',  [AdminController::class, 'deleteUser']);

        // Reservations management
        Route::get('/admin/reservations',         [AdminController::class, 'reservations']);
        Route::delete('/admin/reservations/{id}', [AdminController::class, 'deleteReservation']);

        // Avis management (admin)
        Route::get('/admin/reviews',         [AdminController::class, 'reviews']);
        Route::delete('/admin/reviews/{id}', [AdminController::class, 'deleteReview']);
    });

    Route::post('/ai/analyze-sentiment',    [GeminiController::class, 'analyzeSentiment']);
    Route::post('/ai/generate-description', [GeminiController::class, 'generateDescription']);
});
