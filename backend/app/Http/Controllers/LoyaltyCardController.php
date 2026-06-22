<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class LoyaltyCardController extends Controller
{
    public function downloadCard(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'Non autorisé'], 401);
        }

        $user->load('loyaltyCard');
        $card = $user->loyaltyCard;

        if (!$card) {
            return response()->json(['message' => 'Aucune carte de fidélité trouvée pour cet utilisateur.'], 404);
        }

        // Generate QR Code as base64
        $qrCode = base64_encode(QrCode::format('svg')->size(100)->generate($card->card_number));

        $pdf = Pdf::loadView('loyalty.card', compact('user', 'card', 'qrCode'));

        return $pdf->download('carte-fidelite-' . $card->card_number . '.pdf');
    }
}
