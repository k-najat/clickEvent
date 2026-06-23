import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, Calendar, ArrowRight, Sparkles, Lock } from 'lucide-react';
import api from '../services/api';

export default function RecommendationsSection() {
    const [data,    setData]    = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/recommendations')
           .then(r => setData(r.data))
           .catch(() => {})
           .finally(() => setLoading(false));
    }, []);

    if (loading) return null;
    if (!data)   return null;

    // ── Pas encore 3 réservations → barre de progression ──────────────────────
    if (!data.has_preferences) {
        return (
            <section style={{ padding: '2.5rem 1.5rem', maxWidth: 1200, margin: '0 auto' }}>
                <div style={{ background: 'linear-gradient(135deg,#EBF3FE,#EDE9FE)', borderRadius: 24, padding: '2rem', display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
                    <div style={{ width: 60, height: 60, borderRadius: 16, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(26,115,232,0.15)', flexShrink: 0 }}>
                        <Lock size={26} style={{ color: '#1A73E8' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <h3 style={{ fontWeight: 800, fontSize: '1.05rem', color: '#1A1A2E', marginBottom: 6 }}>
                            &#127919; Recommandations personnalisées
                        </h3>
                        <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: 10 }}>
                            Participez à <strong>{data.needed} événement{data.needed > 1 ? 's' : ''}</strong> de plus pour débloquer vos recommandations personnalisées.
                        </p>
                        {/* Progress bar */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ flex: 1, background: 'rgba(255,255,255,0.6)', borderRadius: 999, height: 8 }}>
                                <div style={{ height: '100%', width: `${(data.reservations / 3) * 100}%`, background: 'linear-gradient(90deg,#1A73E8,#7C3AED)', borderRadius: 999, transition: '0.5s' }} />
                            </div>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1A73E8', whiteSpace: 'nowrap' }}>{data.reservations}/3</span>
                        </div>
                    </div>
                    <Link to="/explore"
                        style={{ padding: '10px 20px', background: '#1A73E8', color: 'white', borderRadius: 12, textDecoration: 'none', fontWeight: 700, fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                        Explorer <ArrowRight size={14} />
                    </Link>
                </div>
            </section>
        );
    }

    if (data.recommendations.length === 0) return null;

    return (
        <section style={{ padding: '1rem 1.5rem 3rem', maxWidth: 1200, margin: '0 auto' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 12 }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                        <Sparkles size={20} style={{ color: '#7C3AED' }} />
                        <h2 style={{ fontWeight: 800, fontSize: '1.3rem', color: '#1A1A2E' }}>Recommandés pour vous</h2>
                        {data.free_offer_eligible && (
                            <span style={{ background: '#D1FAE5', color: '#065F46', fontSize: '0.72rem', fontWeight: 800, padding: '3px 10px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                &#127873; Offre gratuite disponible
                            </span>
                        )}
                        {data.free_offer_used && (
                            <span style={{ background: '#F3F4F6', color: '#6B7280', fontSize: '0.72rem', fontWeight: 700, padding: '3px 10px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                Offre gratuite déjà utilisée
                            </span>
                        )}
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {data.top_categories.map(cat => (
                            <span key={cat} style={{ background: '#EDE9FE', color: '#7C3AED', fontSize: '0.72rem', fontWeight: 700, padding: '3px 10px', borderRadius: 999 }}>
                                {cat}
                            </span>
                        ))}
                    </div>
                </div>
                <Link to="/explore" style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#1A73E8', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none' }}>
                    Voir plus <ArrowRight size={14} />
                </Link>
            </div>

            {/* Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: '1.25rem' }}>
                {data.recommendations.map(event => (
                    <RecoCard key={event.id} event={event} />
                ))}
            </div>
        </section>
    );
}

function RecoCard({ event }) {
    const date   = new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

    return (
        <Link to={`/events/${event.id}`} style={{ textDecoration: 'none' }}>
            <div style={{ background: 'white', borderRadius: 20, overflow: 'hidden', boxShadow: '0 4px 24px rgba(124,58,237,0.10)', border: '1px solid #EDE9FE', transition: 'all 0.3s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(124,58,237,0.18)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 24px rgba(124,58,237,0.10)'; }}>

                {/* Recommended badge */}
                <div style={{ position: 'relative' }}>
                    <img src={event.image || 'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?w=400'} alt={event.title}
                        style={{ width: '100%', height: 170, objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', top: 10, left: 10, background: 'linear-gradient(135deg,#7C3AED,#1A73E8)', color: 'white', padding: '3px 10px', borderRadius: 999, fontSize: '0.68rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Sparkles size={10} /> Pour vous
                    </div>
                    <div style={{ position: 'absolute', top: 10, right: 10, background: '#1A73E8', color: 'white', padding: '3px 10px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 700 }}>
                        {event.prix === 0 ? 'Gratuit' : `${event.prix} DH`}
                    </div>
                </div>

                <div style={{ padding: '0.9rem 1.1rem 1rem' }}>
                    <span style={{ background: '#EDE9FE', color: '#7C3AED', fontSize: '0.68rem', fontWeight: 700, padding: '2px 10px', borderRadius: 999, textTransform: 'uppercase' }}>{event.categorie}</span>
                    <h3 style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1A1A2E', margin: '7px 0 5px', lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{event.title}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#9ca3af', fontSize: '0.78rem', marginBottom: 3 }}><Calendar size={12} />{date}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#9ca3af', fontSize: '0.78rem', marginBottom: 10 }}><MapPin size={12} />{event.lieu || 'Maroc'}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f3f4f6', paddingTop: 8 }}>
                        {event.average_rating > 0
                            ? <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.78rem', fontWeight: 600, color: '#374151' }}><Star size={12} style={{ color: '#FFC107', fill: '#FFC107' }} />{Number(event.average_rating).toFixed(1)}</span>
                            : <span />}
                        <span style={{ color: '#7C3AED', fontWeight: 700, fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 3 }}>Réserver <ArrowRight size={12} /></span>
                    </div>
                </div>
            </div>
        </Link>
    );
}
