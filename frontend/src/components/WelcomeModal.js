import React, { useEffect, useState } from 'react';
import { X, Star, Zap, Gift, ArrowRight } from 'lucide-react';

export default function WelcomeModal({ userName, onClose }) {
    const [step, setStep] = useState(0);

    // Auto-close après 15s
    useEffect(() => {
        const t = setTimeout(onClose, 15000);
        return () => clearTimeout(t);
    }, [onClose]);

    const steps = [
        {
            icon: '',
            title: `Bienvenue, ${userName || 'chez ClickEvent'} !`,
            desc:  'Découvrez les meilleurs événements au Maroc et réservez vos billets en quelques clics.',
        },
        {
            icon: '',
            title: 'Recommandations personnalisées',
            desc:  'Participez à 3 événements et notre système analysera vos préférences pour vous suggérer des événements adaptés à vos goûts.',
        },
        {
            icon: '',
            title: 'Notifications intelligentes',
            desc:  'Soyez alerté dès qu\'un nouvel événement correspond à vos catégories préférées ou quand vous avez de nouvelles recommandations.',
        },
    ];

    const current = steps[step];

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div style={{ background: 'white', borderRadius: 28, maxWidth: 460, width: '100%', overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.2)', animation: 'popIn 0.35s ease' }}>

                {/* Header */}
                <div style={{ background: 'linear-gradient(135deg,#1A73E8 0%,#7C3AED 100%)', padding: '2.5rem 1.5rem 2rem', textAlign: 'center', position: 'relative' }}>
                    <button onClick={onClose}
                        style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(255,255,255,0.2)', border: 'none', cursor: 'pointer', borderRadius: 8, padding: 6, color: 'white' }}>
                        <X size={16} />
                    </button>
                    <div style={{ fontSize: '3.5rem', marginBottom: 8 }}>{current.icon}</div>
                    <h2 style={{ color: 'white', fontWeight: 900, fontSize: '1.3rem', marginBottom: 6 }}>{current.title}</h2>
                    <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.875rem', lineHeight: 1.6 }}>{current.desc}</p>
                </div>

                {/* Features list (step 0 only) */}
                {step === 0 && (
                    <div style={{ padding: '1.25rem 1.5rem 0' }}>
                        {[
                            { icon: <Star size={15} style={{ color: '#7C3AED' }} />, bg: '#EDE9FE', text: 'Recommandations après 3 participations' },
                            { icon: <Zap  size={15} style={{ color: '#1A73E8' }} />, bg: '#EBF3FE', text: 'Alertes pour les nouveaux événements' },
                            { icon: <Gift size={15} style={{ color: '#D97706' }} />, bg: '#FEF3C7', text: 'Réduction de 70% après 3 réservations' },
                        ].map((f, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: i < 2 ? '1px solid #f3f4f6' : 'none' }}>
                                <div style={{ width: 30, height: 30, borderRadius: 8, background: f.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    {f.icon}
                                </div>
                                <span style={{ fontSize: '0.85rem', color: '#374151', fontWeight: 500 }}>{f.text}</span>
                            </div>
                        ))}
                    </div>
                )}

                {/* Footer */}
                <div style={{ padding: '1.25rem 1.5rem' }}>
                    {/* Step dots */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 16 }}>
                        {steps.map((_, i) => (
                            <div key={i} onClick={() => setStep(i)} style={{ width: i === step ? 20 : 8, height: 8, borderRadius: 999, background: i === step ? '#1A73E8' : '#e5e7eb', cursor: 'pointer', transition: '0.25s' }} />
                        ))}
                    </div>

                    <div style={{ display: 'flex', gap: 10 }}>
                        {step < steps.length - 1 ? (
                            <>
                                <button onClick={onClose}
                                    style={{ flex: 1, padding: '10px', border: '2px solid #e8f0fe', borderRadius: 14, background: 'white', cursor: 'pointer', fontWeight: 600, color: '#6b7280', fontSize: '0.875rem' }}>
                                    Passer
                                </button>
                                <button onClick={() => setStep(s => s + 1)}
                                    style={{ flex: 2, padding: '10px', border: 'none', borderRadius: 14, background: '#1A73E8', color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                                    Suivant <ArrowRight size={15} />
                                </button>
                            </>
                        ) : (
                            <button onClick={onClose}
                                style={{ flex: 1, padding: '12px', border: 'none', borderRadius: 14, background: 'linear-gradient(135deg,#1A73E8,#7C3AED)', color: 'white', cursor: 'pointer', fontWeight: 800, fontSize: '0.95rem' }}>
                                C'est parti ! &#128640;
                            </button>
                        )}
                    </div>
                </div>
            </div>
            <style>{`@keyframes popIn{from{transform:scale(0.85);opacity:0}to{transform:scale(1);opacity:1}}`}</style>
        </div>
    );
}
