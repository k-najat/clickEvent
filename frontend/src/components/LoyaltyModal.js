import React, { useState, useEffect } from 'react';
import { X, Gift, Sparkles, Download, Shield, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

// ─── LoyaltyBar (progress bar) ────────────────────────────────────────────────
export function LoyaltyBar({ count, threshold = 3 }) {
    const progress = count % threshold;
    const pct = (progress / threshold) * 100;
    return (
        <div style={{ background: 'white', borderRadius: 16, padding: '1rem 1.25rem', border: '1px solid #e8f0fe', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Gift size={18} style={{ color: '#1A73E8' }} />
                    <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1A1A2E' }}>Programme Fidélité</span>
                </div>
                <span style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 600 }}>{progress}/{threshold}</span>
            </div>
            <div style={{ background: '#f3f4f6', borderRadius: 999, height: 8, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct || (count > 0 && count % threshold === 0 ? 100 : 0)}%`, background: 'linear-gradient(90deg,#1A73E8,#7C3AED)', borderRadius: 999, transition: '0.5s' }} />
            </div>
            <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: 6 }}>
                {count % threshold === 0 && count > 0
                    ? ' Réduction de 70% disponible !'
                    : `Encore ${threshold - (count % threshold)} réservation${threshold - (count % threshold) > 1 ? 's' : ''} pour une réduction de 70%`}
            </p>
        </div>
    );
}

// ─── LoyaltyModal (ticket gratuit) ────────────────────────────────────────────
export default function LoyaltyModal({ events = [], onClose }) {
    const [selected, setSelected] = useState(null);
    const [claimed,  setClaimed]  = useState(false);

    const available = events.filter(e => e.status === 'ouvert' && new Date(e.date) > new Date());

    const handleClaim = async () => {
        if (!selected) return;
        try {
            await api.post('/reservations', {
                event_id:    selected.id,
                places:      1,
                ticket_type: 'Ticket Fidélité (-70%)',
            });
            setClaimed(true);
        } catch (err) {
            alert(err.response?.data?.message || 'Erreur lors de la réservation.');
        }
    };

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div style={{ background: 'white', borderRadius: 28, maxWidth: 500, width: '100%', overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.25)', animation: 'popIn 0.3s ease' }}>

                <div style={{ background: 'linear-gradient(135deg,#1A73E8,#7C3AED)', padding: '2rem 1.5rem 1.5rem', textAlign: 'center', position: 'relative' }}>
                    <button onClick={onClose} style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(255,255,255,0.2)', border: 'none', cursor: 'pointer', borderRadius: 8, padding: 6, color: 'white' }}>
                        <X size={18} />
                    </button>
                    <div style={{ width: 72, height: 72, background: 'rgba(255,255,255,0.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', border: '3px solid rgba(255,255,255,0.4)' }}>
                        <Gift size={36} style={{ color: 'white' }} />
                    </div>
                    <h2 style={{ color: 'white', fontWeight: 900, fontSize: '1.4rem', marginBottom: 6 }}>&#127881; Félicitations !</h2>
                    <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem' }}>
                        Vous avez effectué <strong>3 réservations</strong> !<br />
                        Vous gagnez <strong>1 ticket gratuit</strong> de votre choix.
                    </p>
                </div>

                <div style={{ padding: '1.5rem' }}>
                    {claimed ? (
                        <div style={{ textAlign: 'center', padding: '1rem' }}>
                            <div style={{ width: 64, height: 64, background: '#D1FAE5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                                <CheckCircle size={28} style={{ color: '#059669' }} />
                            </div>
                            <h3 style={{ fontWeight: 800, color: '#1A1A2E', marginBottom: 8 }}>Ticket réservé !</h3>
                            <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: 20 }}>
                                Votre ticket gratuit pour <strong>{selected?.title}</strong> a été ajouté à vos billets.
                            </p>
                            <button onClick={onClose} style={{ padding: '10px 24px', background: '#1A73E8', color: 'white', border: 'none', borderRadius: 12, cursor: 'pointer', fontWeight: 700 }}>
                                Fermer
                            </button>
                        </div>
                    ) : (
                        <>
                            <p style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1A1A2E', marginBottom: 12 }}>
                                Appliquez votre réduction de 70% sur l'événement de votre choix :
                            </p>
                            {available.length === 0 ? (
                                <p style={{ color: '#9ca3af', textAlign: 'center', padding: '1rem', fontSize: '0.875rem' }}>
                                    Aucun événement disponible.
                                </p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 260, overflowY: 'auto', marginBottom: 16 }}>
                                    {available.map(ev => (
                                        <div key={ev.id} onClick={() => setSelected(ev)}
                                            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 14, border: `2px solid ${selected?.id === ev.id ? '#1A73E8' : '#e8f0fe'}`, background: selected?.id === ev.id ? '#EBF3FE' : 'white', cursor: 'pointer', transition: '0.15s' }}>
                                            <img src={ev.image || 'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?w=80'} alt={ev.title}
                                                style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                                            <div style={{ flex: 1, overflow: 'hidden' }}>
                                                <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#1A1A2E', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ev.title}</div>
                                                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{new Date(ev.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} • {ev.lieu}</div>
                                            </div>
                                            <div style={{ fontWeight: 800, color: selected?.id === ev.id ? '#1A73E8' : '#9ca3af', fontSize: '0.8rem', flexShrink: 0 }}>
                                                {selected?.id === ev.id ? '&#10003;' : `${ev.prix} DH`}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <button onClick={handleClaim} disabled={!selected}
                                style={{ width: '100%', padding: '12px', background: selected ? 'linear-gradient(135deg,#1A73E8,#7C3AED)' : '#e5e7eb', color: selected ? 'white' : '#9ca3af', border: 'none', borderRadius: 14, fontWeight: 800, fontSize: '1rem', cursor: selected ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                <Gift size={18} />
                                {selected ? `Réclamer — ${selected.title}` : 'Sélectionnez un événement'}
                            </button>
                            <button onClick={onClose} style={{ width: '100%', marginTop: 8, padding: '10px', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: '0.8rem' }}>
                                Utiliser plus tard
                            </button>
                        </>
                    )}
                </div>
            </div>
            <style>{`@keyframes popIn{from{transform:scale(0.85);opacity:0}to{transform:scale(1);opacity:1}}`}</style>
        </div>
    );
}
