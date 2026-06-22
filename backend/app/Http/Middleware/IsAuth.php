<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Models\User;

class IsAuth
{
    public function handle(Request $request, Closure $next)
    {
        $token = $request->bearerToken();

        if (!$token) {
            return response()->json(['message' => 'Non authentifié. Token manquant.'], 401);
        }

        $user = User::where('api_token', $token)->first();

        if (!$user) {
            return response()->json(['message' => 'Token invalide ou expiré.'], 401);
        }

        // Inject user into request so controllers can use $request->user()
        $request->merge(['_auth_user' => $user]);
        $request->setUserResolver(fn() => $user);

        return $next($request);
    }
}
