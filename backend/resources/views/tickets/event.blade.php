<!DOCTYPE html>
<html>
<head>
    <title>Ticket - {{ $reservation->ticket_ref }}</title>
    <style>
        body { font-family: sans-serif; }
        .ticket { border: 2px solid #333; padding: 20px; max-width: 600px; margin: 0 auto; }
        .header { text-align: center; border-bottom: 1px solid #ccc; padding-bottom: 10px; }
        .details { margin-top: 20px; }
        .qr-code { text-align: center; margin-top: 30px; }
    </style>
</head>
<body>
    <div class="ticket">
        <div class="header">
            <h1>BILLET D'ÉVÉNEMENT</h1>
            <h2>{{ $reservation->event->title }}</h2>
        </div>
        <div class="details">
            <p><strong>Nom du Client :</strong> {{ $reservation->user->nom }}</p>
            <p><strong>Date :</strong> {{ \Carbon\Carbon::parse($reservation->event->date)->format('d/m/Y H:i') }}</p>
            <p><strong>Lieu :</strong> {{ $reservation->event->lieu }}</p>
            <p><strong>Places :</strong> {{ $reservation->places }}</p>
            <p><strong>Prix Total :</strong> {{ $reservation->total_prix }} DH</p>
            <p><strong>Référence :</strong> {{ $reservation->ticket_ref }}</p>
        </div>
        <div class="qr-code">
            <img src="data:image/svg+xml;base64,{{ $qrCode }}" alt="QR Code">
        </div>
    </div>
</body>
</html>