<?php
$log = file_get_contents(__DIR__ . '/storage/logs/laravel.log');
// Get last 3000 chars
echo substr($log, -3000);
