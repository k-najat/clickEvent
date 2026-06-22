<?php
// Test direct DB query for events
require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

try {
    $events = \App\Models\Event::latest()->take(3)->get(['id','title','status','date']);
    echo "Events count: " . \App\Models\Event::count() . "\n";
    foreach ($events as $e) {
        echo "- [{$e->id}] {$e->title} | status:{$e->status} | date:{$e->date}\n";
    }
} catch (\Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
