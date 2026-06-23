<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\UserPreference;
use App\Models\Notification;
use App\Models\Event;
use App\Models\Reservation;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class RecommendationController extends Controller
{
    // ─── Appliquer la réduction de fidélité de 70% si l'utilisateur a une carte active ───
    public static function checkAndApplyLoyaltyDiscount($user, $event)
    {
        try {
            if (!$user || !$event) {
                return;
            }
            
            // Skip if user is admin
            if (isset($user->role) && $user->role === 'admin') {
                return;
            }
            
            if (!$user->relationLoaded('loyaltyCard')) {
                $user->load('loyaltyCard');
            }

            if ($user->loyaltyCard && $user->loyaltyCard->status === 'Active') {
                $event->prix_original = $event->prix;
                $event->prix = round($event->prix * 0.3, 2);
                $event->has_loyalty_discount = true;
                $event->loyalty_discount_percentage = 70;

                if ($event->ticket_types) {
                    $types = is_array($event->ticket_types) ? $event->ticket_types : json_decode($event->ticket_types, true);
                    if (is_array($types)) {
                        foreach ($types as &$type) {
                            if (isset($type['price'])) {
                                $type['price_original'] = $type['price'];
                                $type['price'] = round($type['price'] * 0.3, 2);
                            }
                        }
                        $event->ticket_types = $types;
                    }
                }
            }
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error("Loyalty discount error: " . $e->getMessage());
        }
    }

    // ─── Récupérer les recommandations pour l'utilisateur connecté ────────────
    public function recommendations(Request $request)
    {
        $user  = $request->user();
        $count = Reservation::where('user_id', $user->id)->where('status', 'paid')->count();

        // Moins de 3 réservations → pas encore de recommandations
        if ($count < 3) {
            return response()->json([
                'has_preferences' => false,
                'reservations'    => $count,
                'needed'          => 3 - $count,
                'recommendations' => [],
                'top_categories'  => [],
                'free_offer_eligible' => false,
                'free_offer_used'     => false,
            ]);
        }

        // Top catégories préférées
        $prefs = UserPreference::where('user_id', $user->id)
                               ->orderByDesc('score')
                               ->take(3)
                               ->get();

        if ($prefs->isEmpty()) {
            // Recalculer les préférences si elles n'existent pas encore
            $this->recalculatePreferences($user->id);
            $prefs = UserPreference::where('user_id', $user->id)
                                   ->orderByDesc('score')
                                   ->take(3)
                                   ->get();
        }

        $topCategories  = $prefs->pluck('categorie')->toArray();
        $reservedEvents = Reservation::where('user_id', $user->id)->pluck('event_id');

        // Événements recommandés = même catégorie + pas encore réservé + ouvert
        $recommendations = Event::whereIn('categorie', $topCategories)
                                 ->whereNotIn('id', $reservedEvents)
                                 ->where('status', 'ouvert')
                                 ->where('date', '>', now())
                                 ->with('reviews')
                                 ->orderByDesc('created_at')
                                 ->take(6)
                                 ->get();

        // Appliquer la réduction de fidélité si éligible
        foreach ($recommendations as $ev) {
            self::checkAndApplyLoyaltyDiscount($user, $ev);
        }

        return response()->json([
            'has_preferences' => true,
            'reservations'    => $count,
            'top_categories'  => $topCategories,
            'preferences'     => $prefs,
            'recommendations' => $recommendations,
            'free_offer_eligible' => (bool)$user->free_offer_eligible,
            'free_offer_used'     => (bool)$user->free_offer_used,
        ]);
    }

    // ─── Récupérer les notifications ──────────────────────────────────────────
    public function notifications(Request $request)
    {
        $notifs = Notification::where('user_id', $request->user()->id)
                              ->orderByDesc('created_at')
                              ->take(20)
                              ->get();

        $unread = $notifs->where('read', false)->count();

        return response()->json(['notifications' => $notifs, 'unread' => $unread]);
    }

    // ─── Marquer tout comme lu ────────────────────────────────────────────────
    public function markAllRead(Request $request)
    {
        Notification::where('user_id', $request->user()->id)
                    ->where('read', false)
                    ->update(['read' => true]);

        return response()->json(['message' => 'OK']);
    }

    // ─── Marquer une notification comme lue ──────────────────────────────────
    public function markRead(Request $request, $id)
    {
        Notification::where('user_id', $request->user()->id)
                    ->where('id', $id)
                    ->update(['read' => true]);

        return response()->json(['message' => 'OK']);
    }

    // ─── Recalcul des préférences (appelé après chaque réservation) ───────────
    public static function recalculatePreferences(int $userId): void
    {
        $reservations = Reservation::where('user_id', $userId)
                                   ->where('status', 'paid')
                                   ->with('event')
                                   ->get();

        // Compter par catégorie
        $scores = [];
        foreach ($reservations as $r) {
            if ($r->event) {
                $cat = $r->event->categorie;
                $scores[$cat] = ($scores[$cat] ?? 0) + 1;
            }
        }

        // Mettre à jour user_preferences
        foreach ($scores as $categorie => $score) {
            UserPreference::updateOrCreate(
                ['user_id' => $userId, 'categorie' => $categorie],
                ['score' => $score]
            );
        }
    }

    // ─── Envoyer notification après réservation (appelé depuis ReservationController) ──
    public static function handlePostReservation(int $userId, Event $event): void
    {
        // 1. Recalculer les préférences
        self::recalculatePreferences($userId);

        $count = Reservation::where('user_id', $userId)->where('status', 'paid')->count();

        // Mettre à jour les statistiques de l'utilisateur
        $user = \App\Models\User::find($userId);
        if ($user) {
            $user->participated_events_count = $count;
            
            // Si l'utilisateur atteint 3 réservations ou plus et n'a pas encore de carte
            if ($count >= 3 && !$user->loyalty_card_id) {
                $user->loyalty_card_eligible = true;
                
                // Générer une carte de fidélité automatique
                $cardNumber = 'LOY-' . strtoupper(Str::random(3)) . '-' . str_pad($user->id, 5, '0', STR_PAD_LEFT);
                
                $loyaltyCard = \App\Models\LoyaltyCard::create([
                    'user_id' => $user->id,
                    'card_number' => $cardNumber,
                    'discount_percentage' => 70,
                    'qr_code' => $cardNumber,
                    'issue_date' => now()->toDateString(),
                    'status' => 'Active',
                ]);
                
                $user->loyalty_card_id = $loyaltyCard->id;
                $user->save();

                // Notification lors de l’obtention de la carte
                $notification = Notification::create([
                    'user_id' => $user->id,
                    'type'    => 'loyalty_card',
                    'title'   => '&#127881; Carte de Fidélité VIP obtenue !',
                    'message' => 'Félicitations ! Vous avez participé à 3 événements. Vous avez gagné une Carte de Fidélité.',
                    'data'    => ['action' => 'view_loyalty_card', 'card_number' => $cardNumber],
                ]);

                try {
                    Mail::raw($notification->message, function ($message) use ($user, $notification) {
                        $message->to($user->email)->subject($notification->title);
                    });
                } catch (\Exception $e) {
                    \Illuminate\Support\Facades\Log::error("Email error: " . $e->getMessage());
                }
            } else {
                $user->save();
            }
        }

        // 3. Notification tous les 3 (6, 9, 12...)
        if ($count > 3 && $count % 3 === 0) {
            $notification = Notification::create([
                'user_id' => $userId,
                'type'    => 'recommendation',
                'title'   => '&#10024; Nouvelles recommandations !',
                'message' => "Basé sur vos {$count} participations, nous avons mis à jour vos recommandations.",
                'data'    => ['action' => 'view_recommendations'],
            ]);

            try {
                $user = \App\Models\User::find($userId);
                Mail::raw($notification->message, function ($message) use ($user, $notification) {
                    $message->to($user->email)->subject($notification->title);
                });
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::error("Email error: " . $e->getMessage());
            }
        }
    }

    // ─── Notifier les utilisateurs d'un nouvel événement dans leur catégorie ──
    public static function notifyNewEvent(Event $event): void
    {
        $interestedUsers = UserPreference::where('categorie', $event->categorie)
                                         ->where('score', '>=', 1)
                                         ->pluck('user_id');

        foreach ($interestedUsers as $userId) {
            $notification = Notification::create([
                'user_id' => $userId,
                'type'    => 'new_event',
                'title'   => '&#127344; Nouvel événement pour vous !',
                'message' => "\"{$event->title}\" vient d'être ajouté dans {$event->categorie}, une catégorie que vous aimez.",
                'data'    => ['event_id' => $event->id, 'action' => 'view_event'],
            ]);

            try {
                $user = \App\Models\User::find($userId);
                Mail::raw($notification->message, function ($message) use ($user, $notification) {
                    $message->to($user->email)->subject($notification->title);
                });
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::error("Email error: " . $e->getMessage());
            }
        }
    }
}
