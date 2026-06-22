<?php
$log = file_get_contents(__DIR__ . '/storage/logs/laravel.log');
// Get last error message only
preg_match_all('/\[.*?\] local\.ERROR: (.+?) \{/', $log, $matches);
$errors = array_slice($matches[1], -5);
foreach ($errors as $e) {
    echo $e . "\n---\n";
}
