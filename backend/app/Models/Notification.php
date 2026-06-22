<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    protected $table = 'notifications';

    protected $fillable = ['user_id', 'type', 'title', 'message', 'read', 'data'];

    protected $casts = ['data' => 'array', 'read' => 'boolean'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
