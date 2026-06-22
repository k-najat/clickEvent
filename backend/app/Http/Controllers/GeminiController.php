<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GeminiController extends Controller
{
    private string $apiKey;
    private string $apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent';

    public function __construct()
    {
        $this->apiKey = config('services.gemini.key', '');
    }

    // ─── 1. Générer une description d'événement ───────────────────────────────
    public function generateDescription(Request $request)
    {
        $request->validate([
            'keywords' => 'required|string|max:300',
        ]);

        if (empty($this->apiKey) || $this->apiKey === 'your_gemini_api_key_here') {
            return response()->json([
                'message' => 'Clé Gemini non configurée. Ajoutez GEMINI_API_KEY dans le fichier .env'
            ], 500);
        }

        $prompt = "Tu es un expert en marketing événementiel. 
Génère une description attrayante et professionnelle pour un événement basé sur ces mots-clés : \"{$request->keywords}\".
La description doit :
- Faire entre 3 et 5 phrases
- Être en français
- Donner envie aux gens de participer
- Être enthousiaste mais professionnelle
Réponds uniquement avec la description, sans titre ni introduction.";

        [$text, $error] = $this->callGemini($prompt);

        // Si quota dépassé → fallback mock pour la démo
        if (!$text && str_contains($error ?? '', 'Quota')) {
            $mock = $this->mockDescription($request->keywords);
            return response()->json([
                'description' => $mock,
                'notice'      => 'Quota Gemini dépassé — description générée en mode démo.',
            ]);
        }

        if (!$text) {
            return response()->json(['message' => $error ?? 'Erreur lors de la génération.'], 500);
        }

        return response()->json(['description' => $text]);
    }

    // ─── 2. Analyser le sentiment d'un avis ──────────────────────────────────
    public function analyzeSentiment(Request $request)
    {
        $request->validate([
            'commentaire' => 'required|string|max:1000',
        ]);

        if (empty($this->apiKey) || $this->apiKey === 'your_gemini_api_key_here') {
            return response()->json(['sentiment' => 'Inconnu'], 200);
        }

        $prompt = "Analyse le sentiment de cet avis sur un événement : \"{$request->commentaire}\"
Réponds UNIQUEMENT avec un seul mot : \"Positif\" ou \"Négatif\".";

        [$text] = $this->callGemini($prompt);

        if (!$text) {
            return response()->json(['sentiment' => 'Inconnu'], 200);
        }

        $sentiment = str_contains(strtolower($text), 'positif') ? 'Positif' : 'Négatif';

        return response()->json(['sentiment' => $sentiment]);
    }

    // ─── Helper : appel API Gemini ────────────────────────────────────────────
    // Retourne [text|null, errorMessage|null]
    private function callGemini(string $prompt): array
    {
        try {
            $response = Http::timeout(20)
                ->withHeaders(['Content-Type' => 'application/json'])
                ->post("{$this->apiUrl}?key={$this->apiKey}", [
                    'contents' => [
                        [
                            'parts' => [['text' => $prompt]]
                        ]
                    ],
                    'generationConfig' => [
                        'temperature'     => 0.7,
                        'maxOutputTokens' => 500,
                    ],
                ]);

            if ($response->failed()) {
                $status = $response->status();
                $body   = $response->json();
                $msg    = $body['error']['message'] ?? "Erreur HTTP $status";

                Log::error("Gemini API error: $status — $msg");

                // Messages clairs selon le code HTTP
                $friendlyMsg = match($status) {
                    400 => "Requête invalide : $msg",
                    401, 403 => "Clé API invalide ou non autorisée. Vérifiez GEMINI_API_KEY dans .env",
                    429 => "Quota Gemini dépassé. Réessayez plus tard.",
                    500, 503 => "Serveur Gemini indisponible. Réessayez.",
                    default   => "Erreur Gemini ($status) : $msg",
                };

                return [null, $friendlyMsg];
            }

            $text = $response->json('candidates.0.content.parts.0.text');

            if (!$text) {
                Log::warning('Gemini: réponse vide', $response->json());
                return [null, 'Gemini n\'a pas retourné de texte.'];
            }

            return [trim($text), null];

        } catch (\Illuminate\Http\Client\ConnectionException $e) {
            Log::error('Gemini connexion: ' . $e->getMessage());
            return [null, 'Impossible de contacter Gemini. Vérifiez votre connexion internet.'];
        } catch (\Exception $e) {
            Log::error('Gemini exception: ' . $e->getMessage());
            return [null, 'Erreur inattendue : ' . $e->getMessage()];
        }
    }

    // ─── Mock description pour démo (quand quota dépassé) ───────────────────
    private function mockDescription(string $keywords): string
    {
        $kw = strtolower($keywords);

        if (str_contains($kw, 'music') || str_contains($kw, 'concert') || str_contains($kw, 'festival')) {
            return "Plongez dans une expérience musicale inoubliable qui éveillera tous vos sens ! Cet événement exceptionnel réunit les meilleurs artistes pour une nuit de performances live époustouflantes. Laissez-vous emporter par des rythmes envoûtants dans une atmosphère électrisante. Ne manquez pas ce rendez-vous incontournable qui promet de créer des souvenirs impérissables.";
        }
        if (str_contains($kw, 'sport') || str_contains($kw, 'marathon') || str_contains($kw, 'course')) {
            return "Relevez le défi et dépassez vos limites lors de cet événement sportif d'exception ! Que vous soyez débutant ou athlète confirmé, cette compétition est faite pour vous. Rejoignez des centaines de participants passionnés dans une ambiance conviviale et stimulante. Inscrivez-vous dès maintenant et vivez une expérience sportive mémorable.";
        }
        if (str_contains($kw, 'tech') || str_contains($kw, 'hackathon') || str_contains($kw, 'ia') || str_contains($kw, 'innovation')) {
            return "Rejoignez les esprits les plus brillants pour un événement tech qui repoussera les frontières de l'innovation ! Découvrez les dernières tendances technologiques à travers des conférences inspirantes et des ateliers pratiques. Networker avec des experts de l'industrie et des entrepreneurs visionnaires. Une opportunité unique de façonner l'avenir numérique ensemble.";
        }
        if (str_contains($kw, 'atelier') || str_contains($kw, 'workshop') || str_contains($kw, 'formation')) {
            return "Développez vos compétences et libérez votre créativité lors de cet atelier unique animé par des experts passionnés ! Dans une ambiance bienveillante et interactive, vous apprendrez des techniques exclusives adaptées à tous les niveaux. Repartez avec de nouvelles connaissances pratiques et des rencontres enrichissantes. Places limitées — réservez vite !";
        }

        return "Préparez-vous à vivre une expérience extraordinaire qui marquera les esprits ! Cet événement unique rassemble des passionnés autour d'une thématique captivante dans un cadre exceptionnel. Venez partager des moments forts, tisser de nouvelles connexions et vous immerger dans une atmosphère festive et chaleureuse. Une occasion rare à ne surtout pas manquer — réservez votre place dès maintenant !";
    }
}
