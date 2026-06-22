<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Event;
use Illuminate\Support\Facades\Storage;

class EventController extends Controller
{
    public function index(Request $request)
    {
        try {
            // Auto-fermer les événements dont la date est passée
            Event::where('status', 'ouvert')
                 ->where('date', '<', now())
                 ->update(['status' => 'fermer']);

            $query = Event::query();

            if ($request->filled('categorie')) {
                $query->where('categorie', $request->categorie);
            }

            if ($request->filled('search')) {
                $query->where('title', 'like', '%' . $request->search . '%');
            }

            if ($request->filled('location')) {
                $query->where('lieu', 'like', '%' . $request->location . '%');
            }

            if ($request->filled('max_price')) {
                $query->where('prix', '<=', $request->max_price);
            }

            $events = $query->with('reviews')->latest()->get();

            return response()->json($events);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error("Event index error: " . $e->getMessage() . " | " . $e->getTraceAsString());
            return response()->json([], 200);
        }
    }

    public function show(Request $request, $id)
    {
        try {
            $event = Event::with(['reviews.user'])->findOrFail($id);

            // Auto-fermer si la date est passée
            if ($event->status === 'ouvert' && $event->date < now()) {
                $event->update(['status' => 'fermer']);
            }

            $user = $request->user();
            if ($user) {
                \App\Http\Controllers\RecommendationController::checkAndApplyLoyaltyDiscount($user, $event);
            }

            return response()->json($event);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error("Event show error: " . $e->getMessage() . " | " . $e->getTraceAsString());
            return response()->json(['message' => 'Événement non trouvé'], 404);
        }
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'prix' => 'required|numeric|min:0',
            'date' => 'required|date',
            'categorie' => 'required|string',
            'capacite' => 'required|integer|min:1',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'lieu' => 'nullable|string',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
        ]);

        $data = $request->all();

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('events', 'public');
            $data['image'] = Storage::url($path);
        }

        $event = Event::create($data);

        // Notifier les utilisateurs intéressés par cette catégorie
        \App\Http\Controllers\RecommendationController::notifyNewEvent($event);

        return response()->json($event, 201);
    }

    public function update(Request $request, $id)
    {
        $event = Event::findOrFail($id);

        $request->validate([
            'title' => 'string|max:255',
            'prix' => 'numeric|min:0',
            'date' => 'date',
            'capacite' => 'integer|min:0',
        ]);

        $data = $request->all();

        if ($request->hasFile('image')) {
            // Delete old image if exists
            if ($event->image) {
                $oldPath = str_replace('/storage/', '', $event->image);
                Storage::disk('public')->delete($oldPath);
            }
            $path = $request->file('image')->store('events', 'public');
            $data['image'] = Storage::url($path);
        }

        $event->update($data);

        return response()->json($event);
    }

    public function destroy($id)
    {
        $event = Event::findOrFail($id);
        if ($event->image) {
            $oldPath = str_replace('/storage/', '', $event->image);
            Storage::disk('public')->delete($oldPath);
        }
        $event->delete();

        return response()->json(['message' => 'Événement supprimé']);
    }
}
