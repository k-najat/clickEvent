<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    protected $table = 'events';

    protected $fillable = [
        'title',
        'description',
        'prix',
        'date',
        'image',
        'status',
        'categorie',
        'capacite',
        'lieu',
        'latitude',
        'longitude',
        'organizer_name',
        'organizer_image',
        'organizer_bio',
        'ticket_types',
    ];

    protected $casts = [
        'ticket_types' => 'array',
        'date' => 'datetime',
    ];

    public function reservations()
    {
        return $this->hasMany(Reservation::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function getAverageRatingAttribute()
    {
        return $this->reviews()->avg('note') ?: 0;
    }

    protected $appends = ['average_rating'];
}
