<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Event;
use App\Models\Reservation;
use App\Models\User;

class DashboardController extends Controller
{
    public function stats()
    {
        $revenus_totaux = Reservation::where('status', 'paid')->sum('total_prix');
        $nb_reservations = Reservation::count();
        $nb_evenements = Event::count();
        $nb_clients = User::where('role', 'client')->count();

        $evenements_populaires = Event::withCount('reservations')
            ->orderBy('reservations_count', 'desc')
            ->take(5)
            ->get();

        return response()->json([
            'revenus_totaux' => $revenus_totaux,
            'nb_reservations' => $nb_reservations,
            'nb_evenements' => $nb_evenements,
            'nb_clients' => $nb_clients,
            'evenements_populaires' => $evenements_populaires,
        ]);
    }
}
