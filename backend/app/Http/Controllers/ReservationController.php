<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Reservation;
use App\Models\Event;
use Illuminate\Support\Str;
use Barryvdh\DomPDF\Facade\Pdf;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class ReservationController extends Controller
{
    public function index(Request $request)
    {
        return response()->json($request->user()->reservations()->with('event')->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'event_id' => 'required|exists:events,id',
            'places' => 'required|integer|min:1',
            'ticket_type' => 'nullable|string',
        ]);

        $event = Event::findOrFail($request->event_id);
        $user = $request->user();
        
        $isLoyaltyDiscountApplied = false;
        // Charger le modèle de fidélité si nécessaire
        if ($user && !$user->relationLoaded('loyaltyCard')) {
            $user->load('loyaltyCard');
        }
        if ($user && $user->loyaltyCard && $user->loyaltyCard->status === 'Active') {
            $isLoyaltyDiscountApplied = true;
        }

        // Calculate price based on ticket type
        $price = $event->prix;
        if ($request->ticket_type && $event->ticket_types) {
            foreach ($event->ticket_types as $type) {
                if ($type['name'] === $request->ticket_type) {
                    $price = $type['price'];
                    break;
                }
            }
        }

        if ($isLoyaltyDiscountApplied) {
            $price = round($price * 0.3, 2);
        }

        // Business rules
        if ($event->date < now()) {
            return response()->json(['message' => 'Impossible de réserver pour un événement passé.'], 400);
        }

        if ($event->capacite < $request->places) {
            return response()->json(['message' => 'Nombre de places insuffisant.'], 400);
        }

        if ($event->status === 'fermer') {
            return response()->json(['message' => 'L\'événement est fermé.'], 400);
        }

        $reservation = Reservation::create([
            'user_id' => $request->user()->id,
            'event_id' => $event->id,
            'places' => $request->places,
            'total_prix' => $price * $request->places,
            'ticket_ref' => 'TKT-' . strtoupper(Str::random(10)),
            'ticket_type' => $request->ticket_type,
            'status' => 'paid',
        ]);

        if ($isLoyaltyDiscountApplied) {
            // Notification lorsque la carte est utilisée
            \App\Models\Notification::create([
                'user_id' => $user->id,
                'type'    => 'loyalty_card_used',
                'title'   => '&#128179; Carte de Fidélité utilisée',
                'message' => "Votre carte de fidélité {$user->loyaltyCard->card_number} a été utilisée pour réserver \"{$event->title}\".",
                'data'    => ['reservation_id' => $reservation->id],
            ]);

            // Notification lorsqu’une réduction est appliquée
            \App\Models\Notification::create([
                'user_id' => $user->id,
                'type'    => 'loyalty_discount_applied',
                'title'   => '&#10024; Réduction de 70% appliquée !',
                'message' => "Une réduction de 70% a été appliquée sur votre réservation pour \"{$event->title}\".",
                'data'    => ['reservation_id' => $reservation->id],
            ]);
        }

        // Update capacity
        $event->decrement('capacite', $request->places);

        // ─── Système de recommandation ────────────────────────────────────────
        \App\Http\Controllers\RecommendationController::handlePostReservation(
            $request->user()->id,
            $event
        );

        return response()->json($reservation, 201);
    }

    public function downloadTicket($id)
    {
        $reservation = Reservation::with(['user', 'event'])->findOrFail($id);

        // Generate QR Code as base64
        $qrCode = base64_encode(QrCode::format('svg')->size(100)->generate($reservation->ticket_ref));

        $pdf = Pdf::loadView('tickets.event', compact('reservation', 'qrCode'));

        return $pdf->download('ticket-' . $reservation->ticket_ref . '.pdf');
    }

    // ─── Loyalty Status ───────────────────────────────────────────────────────
    // Retourne le nb de réservations du client + si éligible à la réduction de 70%
    public function loyaltyStatus(Request $request)
    {
        $user  = $request->user();
        $count = Reservation::where('user_id', $user->id)
                             ->where('status', 'paid')
                             ->count();

        $threshold    = 3;           // carte de fidélité après 3 réservations
        $progress     = min($count, $threshold);
        
        if ($user && !$user->relationLoaded('loyaltyCard')) {
            $user->load('loyaltyCard');
        }

        return response()->json([
            'total_reservations' => $count,
            'threshold'          => $threshold,
            'progress'           => $progress,
            'eligible'           => (bool)$user->loyalty_card_eligible,
            'has_loyalty_card'   => (bool)($user->loyalty_card_id !== null),
            'loyalty_card'       => $user->loyaltyCard,
        ]);
    }

    // ─── Cancel Reservation ───────────────────────────────────────────────────────
    public function cancel(Request $request, $id)
    {
        $user = $request->user();
        $reservation = Reservation::where('user_id', $user->id)->findOrFail($id);

        // Check 48-hour cancellation window
        if ($reservation->created_at->diffInHours(now()) > 48) {
            return response()->json(['message' => 'Cancellation is only allowed within 2 days of reservation.'], 422);
        }

        // Restore event capacity
        $event = $reservation->event;
        $event->increment('capacite', $reservation->places);

        // Permanently delete reservation
        $reservation->delete();

        // Calculate active paid reservations count
        $activeReservationsCount = Reservation::where('user_id', $user->id)
            ->where('status', 'paid')
            ->count();

        // If active count < 3, revoke loyalty card
        if ($activeReservationsCount < 3 && $user->loyalty_card_id) {
            // Revoke loyalty card
            if ($user->loyaltyCard) {
                $user->loyaltyCard()->update(['status' => 'Revoked']);
            }
            $user->update([
                'loyalty_card_eligible' => false,
                'loyalty_card_id' => null,
            ]);
        }

        // Refresh user to get latest state
        $user->refresh();

        // Load user's reservations (with events) and loyalty status
        $reservations = $user->reservations()->with('event')->get();
        $loyaltyStatus = [
            'total_reservations' => $activeReservationsCount,
            'threshold' => 3,
            'progress' => min($activeReservationsCount, 3),
            'eligible' => (bool) $user->loyalty_card_eligible,
            'has_loyalty_card' => (bool) $user->loyalty_card_id,
            'loyalty_card' => $user->loyaltyCard,
        ];

        return response()->json([
            'message' => 'Réservation annulée avec succès.',
            'reservations' => $reservations,
            'loyaltyStatus' => $loyaltyStatus,
            'user' => $user,
        ]);
    }
}
