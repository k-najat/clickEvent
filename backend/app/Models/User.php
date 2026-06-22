<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $table = 'users';

    protected $fillable = [
        'nom',
        'email',
        'password',
        'role',
        'api_token',
        'participated_events_count',
        'free_offer_eligible',
        'free_offer_used',
        'loyalty_card_eligible',
        'loyalty_card_id',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'api_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password'          => 'hashed',
            'free_offer_eligible' => 'boolean',
            'free_offer_used'     => 'boolean',
            'loyalty_card_eligible' => 'boolean',
        ];
    }

    public function reservations()
    {
        return $this->hasMany(Reservation::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function loyaltyCard()
    {
        return $this->belongsTo(LoyaltyCard::class, 'loyalty_card_id');
    }
}
