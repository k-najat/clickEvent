import React, { useEffect, useState } from 'react';
import { X, Sparkles, Calendar, MapPin, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function RecommendationModal({ user }) {
    const [open, setOpen] = useState(false);
    const [events, setEvents] = useState([]);

    useEffect(() => {
        if (!user) return;
        
        api.get('/recommendations')
            .then(res => {
                const data = res.data;
                if (data.has_preferences && data.recommendations && data.recommendations.length > 0) {
                    const seenKey = `seen_recos_${user.id}`;
                    const seenIds = JSON.parse(localStorage.getItem(seenKey) || '[]');
                    
                    // Filtrer les événements non vus
                    const unseen = data.recommendations.filter(ev => !seenIds.includes(ev.id));
                    
                    if (unseen.length > 0) {
                        setEvents(unseen);
                        setOpen(true);
                    }
                }
            })
            .catch(() => {});
    }, [user]);

    const handleClose = () => {
        if (user && events.length > 0) {
            const seenKey = `seen_recos_${user.id}`;
            const seenIds = JSON.parse(localStorage.getItem(seenKey) || '[]');
            const updatedSeenIds = [...new Set([...seenIds, ...events.map(ev => ev.id)])];
            localStorage.setItem(seenKey, JSON.stringify(updatedSeenIds));
        }
        setOpen(false);
    };

    if (!open || events.length === 0) return null;

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(13, 27, 42, 0.65)', backdropFilter: 'blur(8px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div style={{ background: 'white', borderRadius: 28, maxWidth: 540, width: '100%', overflow: 'hidden', boxShadow: '0 24px 80px rgba(124, 58, 237, 0.25)', animation: 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)', border: '1px solid rgba(124, 58, 237, 0.1)' }}>
                
                {/* Header */}
                <div style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #1A73E8 100%)', padding: '2rem 1.5rem 1.5rem', textAlign: 'center', position: 'relative' }}>
                    <button onClick={handleClose}
                        style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(255,255,255,0.2)', border: 'none', cursor: 'pointer', borderRadius: 8, padding: 6, color: 'white', transition: '0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}>
                        <X size={16} />
                    </button>
                    <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                        <Sparkles size={28} color="white" style={{ animation: 'pulse 2s infinite' }} />
                    </div>
                    <h2 style={{ color: 'white', fontWeight: 900, fontSize: '1.4rem', marginBottom: 6 }}>Nouveautés pour vous !</h2>
                    <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                        Nous avons trouvé de nouveaux événements correspondant à vos catégories favorites.
                    </p>
                </div>

                {/* Body - Event List */}
                <div style={{ padding: '1.5rem', maxHeight: '350px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {events.map(event => {
                        const dateStr = new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
                        return (
                            <Link key={event.id} to={`/events/${event.id}`} onClick={handleClose} style={{ textDecoration: 'none' }}>
                                <div style={{ display: 'flex', gap: 14, padding: 10, borderRadius: 18, border: '1px solid #f3f4f6', background: '#FAFBFF', transition: 'all 0.2s', cursor: 'pointer' }}
                                    onMouseEnter={e => { e.currentTarget.style.background = '#f5f3ff'; e.currentTarget.style.borderColor = '#EDE9FE'; e.currentTarget.style.transform = 'translateX(4px)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = '#FAFBFF'; e.currentTarget.style.borderColor = '#f3f4f6'; e.currentTarget.style.transform = 'none'; }}>
                                    
                                    {/* Image */}
                                    <div style={{ width: 80, height: 80, borderRadius: 12, overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
                                        <img src={event.image || 'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?w=150'} alt={event.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </div>

                                    {/* Info */}
                                    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 4 }}>
                                            <span style={{ background: '#EDE9FE', color: '#7C3AED', fontSize: '0.65rem', fontWeight: 700, padding: '2px 8px', borderRadius: 999, textTransform: 'uppercase' }}>
                                                {event.categorie}
                                            </span>
                                            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1A73E8', whiteSpace: 'nowrap' }}>
                                                {event.prix === 0 ? 'Gratuit' : `${event.prix} DH`}
                                            </span>
                                        </div>
                                        <h3 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1A1A2E', margin: '4px 0 6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {event.title}
                                        </h3>
                                        <div style={{ display: 'flex', gap: 12, color: '#9ca3af', fontSize: '0.75rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Calendar size={11} />{dateStr}</div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={11} />{event.lieu || 'Maroc'}</div>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* Footer */}
                <div style={{ padding: '1.25rem 1.5rem 1.5rem', display: 'flex', gap: 12, borderTop: '1px solid #f3f4f6' }}>
                    <button onClick={handleClose}
                        style={{ flex: 1, padding: '12px', border: '2px solid #EDE9FE', borderRadius: 16, background: 'white', cursor: 'pointer', fontWeight: 700, color: '#7C3AED', fontSize: '0.875rem', transition: '0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f5f3ff'}
                        onMouseLeave={e => e.currentTarget.style.background = 'white'}>
                        Plus tard
                    </button>
                    <Link to="/profile" onClick={handleClose}
                        style={{ flex: 2, padding: '12px', border: 'none', borderRadius: 16, background: 'linear-gradient(135deg, #7C3AED, #1A73E8)', color: 'white', cursor: 'pointer', fontWeight: 800, fontSize: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, textDecoration: 'none', boxShadow: '0 4px 14px rgba(124, 58, 237, 0.3)' }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
                        Voir tout <ArrowRight size={14} />
                    </Link>
                </div>
            </div>
            <style>{`
                @keyframes slideUp {
                    from { transform: translateY(30px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
                @keyframes pulse {
                    0% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                    100% { transform: scale(1); }
                }
            `}</style>
        </div>
    );
}
