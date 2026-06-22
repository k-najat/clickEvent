<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LoyaltyCard extends Model
{
    use HasFactory;

    protected $table = 'loyalty_cards';

    protected $fillable = [
        'user_id',
        'card_number',
        'discount_percentage',
        'qr_code',
        'issue_date',
        'status',
    ];

    protected $casts = [
        'issue_date' => 'date',
        'discount_percentage' => 'integer',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
