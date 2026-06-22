<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Review;
use App\Models\Reservation;

class ReviewController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'event_id' => 'required|exists:events,id',
            'note' => 'required|integer|min:1|max:5',
            'commentaire' => 'nullable|string',
        ]);

        // Rule: Only rate after participating (reservation exists)
        $hasReservation = Reservation::where('user_id', $request->user()->id)
            ->where('event_id', $request->event_id)
            ->exists();

        if (!$hasReservation) {
            return response()->json(['message' => 'Vous ne pouvez noter qu\'après avoir réservé cet événement.'], 403);
        }

        $review = Review::updateOrCreate(
            ['user_id' => $request->user()->id, 'event_id' => $request->event_id],
            ['note' => $request->note, 'commentaire' => $request->commentaire]
        );

        return response()->json($review, 201);
    }

    public function destroy(Request $request, $id)
    {
        $review = Review::findOrFail($id);
        
        $user = $request->user();
        // Admin or author can delete
        if (!$user || ($user->role !== 'admin' && $user->id !== $review->user_id)) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $review->delete();
        return response()->json(['message' => 'Avis supprimé']);
    }
}
