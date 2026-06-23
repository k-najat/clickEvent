import React from 'react';
import { X, Gift, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LoyaltyPromoModal({ isLoggedIn, onClose }) {
    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(13, 27, 42, 0.7)', backdropFilter: 'blur(10px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div style={{ background: 'white', borderRadius: 32, maxWidth: 500, width: '100%', overflow: 'hidden', boxShadow: '0 24px 80px rgba(26, 115, 232, 0.3)', animation: 'popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)', border: '1px solid rgba(26,115,232,0.1)' }}>
                
                {/* Header Gradient */}
                <div style={{ background: 'linear-gradient(135deg, #1A73E8 0%, #7C3AED 100%)', padding: '2.5rem 1.5rem 2rem', textAlign: 'center', position: 'relative' }}>
                    <button onClick={onClose}
                        style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.2)', border: 'none', cursor: 'pointer', borderRadius: 10, padding: 6, color: 'white', transition: '0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}>
                        <X size={18} />
                    </button>
                    
                    {/* Floating Icon */}
                    <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 8px 24px rgba(0,0,0,0.15)', position: 'relative' }}>
                        <Gift size={38} style={{ color: '#7C3AED' }} />
                        <span style={{ position: 'absolute', top: -5, right: -5, background: '#FFC107', borderRadius: '50%', padding: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Sparkles size={14} style={{ color: 'white' }} />
                        </span>
                    </div>

                    <h2 style={{ color: 'white', fontWeight: 950, fontSize: '1.5rem', marginBottom: 8, letterSpacing: '-0.5px' }}>
                        Offre Exceptionnelle !
                    </h2>
                    <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.2)', color: 'white', padding: '4px 14px', borderRadius: 999, fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
                        3 Événements = Carte VIP (-70%)
                    </div>
                </div>

                {/* Body Content */}
                <div style={{ padding: '2rem 1.5rem', textAlign: 'center' }}>
                    <p style={{ color: '#1A1A2E', fontSize: '1.05rem', fontWeight: 700, lineHeight: 1.5, marginBottom: 12 }}>
                        Réservez 3 événements sur notre plateforme et obtenez votre Carte de Fidélité VIP !
                    </p>
                    <p style={{ color: '#6b7280', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: 24 }}>
                        Explorez des concerts, festivals, compétitions sportives et conférences à travers le Maroc. Dès votre 3ème participation, vous devenez membre VIP et bénéficiez de 70% de réduction automatique.
                    </p>

                    {/* Action Button */}
                    {isLoggedIn ? (
                        <Link to="/explore" onClick={onClose}
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: '14px', background: 'linear-gradient(135deg, #1A73E8, #7C3AED)', color: 'white', borderRadius: 16, textDecoration: 'none', fontWeight: 800, fontSize: '0.95rem', boxShadow: '0 6px 20px rgba(26,115,232,0.3)', transition: '0.2s' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
                            Découvrir les événements <ArrowRight size={16} />
                        </Link>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            <Link to="/register" onClick={onClose}
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: '14px', background: 'linear-gradient(135deg, #1A73E8, #7C3AED)', color: 'white', borderRadius: 16, textDecoration: 'none', fontWeight: 800, fontSize: '0.95rem', boxShadow: '0 6px 20px rgba(26,115,232,0.3)', transition: '0.2s' }}
                                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
                                onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
                                Rejoindre & Profiter <ArrowRight size={16} />
                            </Link>
                            <Link to="/login" onClick={onClose}
                                style={{ color: '#1A73E8', fontSize: '0.85rem', fontWeight: 700, textDecoration: 'none', padding: '6px' }}>
                                Déjà membre ? Se connecter
                            </Link>
                        </div>
                    )}
                </div>
            </div>
            
            <style>{`
                @keyframes popIn {
                    from { transform: scale(0.85); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
            `}</style>
        </div>
    );
}
