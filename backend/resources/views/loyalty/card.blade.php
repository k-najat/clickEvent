<!DOCTYPE html>
<html>
<head>
    <title>Carte de Fidélité VIP</title>
    <style>
        body { font-family: sans-serif; background-color: #f3f4f6; padding: 30px; }
        .card-container {
            max-width: 450px;
            margin: 0 auto;
            background: linear-gradient(135deg, #0d1b2a 0%, #1b263b 100%);
            color: #ffffff;
            border-radius: 20px;
            padding: 30px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
            border: 2px solid #d4af37; /* Gold border */
            position: relative;
        }
        .header {
            text-align: center;
            border-bottom: 1px solid rgba(212, 175, 55, 0.4);
            padding-bottom: 15px;
            margin-bottom: 20px;
        }
        .header h1 {
            font-size: 24px;
            margin: 0;
            color: #d4af37; /* Gold */
            letter-spacing: 2px;
            font-weight: bold;
        }
        .header p {
            font-size: 11px;
            color: #a0aec0;
            margin: 5px 0 0 0;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .details {
            margin-bottom: 20px;
        }
        .detail-row {
            margin-bottom: 12px;
            font-size: 14px;
        }
        .label {
            color: #a0aec0;
            font-weight: normal;
        }
        .value {
            font-weight: bold;
            color: #ffffff;
        }
        .badge {
            display: inline-block;
            background: #d4af37;
            color: #0d1b2a;
            padding: 5px 12px;
            border-radius: 999px;
            font-size: 11px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .qr-section {
            text-align: center;
            margin-top: 25px;
            padding-top: 15px;
            border-top: 1px dashed rgba(255, 255, 255, 0.2);
        }
        .qr-section img {
            border: 5px solid #ffffff;
            border-radius: 10px;
        }
        .footer {
            text-align: center;
            font-size: 10px;
            color: #718096;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="card-container">
        <div class="header">
            <h1>CARTE DE FIDÉLITÉ</h1>
            <p>MEMBRE PRIVILÈGE VIP</p>
        </div>
        <div class="details">
            <div class="detail-row">
                <span class="label">Nom complet :</span>
                <span class="value">{{ $user->nom }}</span>
            </div>
            <div class="detail-row">
                <span class="label">Numéro de carte :</span>
                <span class="value" style="font-family: monospace; font-size: 16px; color: #d4af37;">{{ $card->card_number }}</span>
            </div>
            <div class="detail-row">
                <span class="label">Date de création :</span>
                <span class="value">{{ \Carbon\Carbon::parse($card->issue_date)->format('d/m/Y') }}</span>
            </div>
            <div class="detail-row" style="margin-top: 15px;">
                <span class="badge">Réduction -70% active</span>
            </div>
        </div>
        <div class="qr-section">
            <img src="data:image/svg+xml;base64,{{ $qrCode }}" alt="QR Code" width="120" height="120">
        </div>
        <div class="footer">
            VibeCheck ClickEvent — Tous droits réservés.
        </div>
    </div>
</body>
</html>
