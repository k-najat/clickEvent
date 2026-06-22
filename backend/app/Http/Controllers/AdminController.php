<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Reservation;

class AdminController extends Controller
{
    // ─── Liste tous les clients ───────────────────────────────────────────────
    public function users()
    {
        $users = User::where('role', 'client')
                     ->withCount('reservations')
                     ->orderByDesc('created_at')
                     ->get();

        return response()->json($users);
    }

    // ─── Supprimer un compte client ───────────────────────────────────────────
    public function deleteUser($id)
    {
        $user = User::findOrFail($id);

        if ($user->role === 'admin') {
            return response()->json(['message' => 'Impossible de supprimer un administrateur.'], 403);
        }

        // Supprimer les réservations et avis liés
        $user->reservations()->delete();
        $user->reviews()->delete();
        $user->delete();

        return response()->json(['message' => 'Compte supprimé avec succès.']);
    }

    // ─── Liste toutes les réservations ────────────────────────────────────────
    public function reservations()
    {
        $reservations = Reservation::with(['user', 'event'])
                                   ->orderByDesc('created_at')
                                   ->get();

        return response()->json($reservations);
    }

    // ─── Supprimer une réservation ────────────────────────────────────────────
    public function deleteReservation($id)
    {
        $reservation = Reservation::findOrFail($id);

        // Remettre la capacité
        $reservation->event()->increment('capacite', $reservation->places);
        $reservation->delete();

        return response()->json(['message' => 'Réservation supprimée avec succès.']);
    }

    // ─── Liste tous les avis ──────────────────────────────────────────────────
    public function reviews()
    {
        $reviews = \App\Models\Review::with(['user', 'event'])
                                     ->orderByDesc('created_at')
                                     ->get();
        return response()->json($reviews);
    }

    // ─── Supprimer un avis ────────────────────────────────────────────────────
    public function deleteReview($id)
    {
        $review = \App\Models\Review::findOrFail($id);
        $review->delete();
        return response()->json(['message' => 'Avis supprimé avec succès.']);
    }
}
