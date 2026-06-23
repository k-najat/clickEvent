import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Star, Zap, Gift, MapPin, Ticket } from 'lucide-react';

const FEATURES = [
    {
        icon: <Ticket  size={22} style={{ color: '#1A73E8' }} />,
        bg:   '#EBF3FE',
        title: 'Reservation en ligne',
        desc:  'Reservez vos billets en quelques clics et recevez votre billet PDF avec QR Code.',
    },
    {
        icon: <Star    size={22} style={{ color: '#D97706' }} />,
        bg:   '#FEF3C7',
        title: 'Recommandations',
        desc:  'Apres 3 participations, le systeme vous suggere des evenements selon vos gouts.',
    },
    {
        icon: <Zap     size={22} style={{ color: '#7C3AED' }} />,
        bg:   '#EDE9FE',
        title: 'Notifications',
        desc:  'Soyez alerté des nouveaux evenements dans vos categories preferees.',
    },
    {
        icon: <Gift    size={22} style={{ color: '#059669' }} />,
        bg:   '#D1FAE5',
        title: 'Programme Fidelite',
        desc:  '3 reservations = 1 ticket gratuit au choix parmi les evenements disponibles.',
    },
    {
        icon: <MapPin  size={22} style={{ color: '#DC2626' }} />,
        bg:   '#FEE2E2',
        title: 'Carte Interactive',
        desc:  'Visualisez la localisation exacte de chaque evenement sur une carte.',
    },
];

// Images hero (Pexels — libres de droits)
const IMGS = [
    'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?auto=compress&cs=tinysrgb&w=400',
    'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=400',
    'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=400',
    'https://images.pexels.com/photos/1540406/pexels-photo-1540406.jpeg?auto=compress&cs=tinysrgb&w=400',
    'https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg?auto=compress&cs=tinysrgb&w=400',
    'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=400',
];

export default function Welcome() {
    const navigate = useNavigate();
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        // Animation d'apparition
        const t = setTimeout(() => setVisible(true), 50);
        return () => clearTimeout(t);
    }, []);

    const handleEnter = () => {
        localStorage.setItem('visited', '1');
        navigate('/');
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: '#F8FAFF',
            display: 'flex',
            flexDirection: 'column',
            opacity: visible ? 1 : 0,
            transition: 'opacity 0.6s ease',
        }}>

            {/* ── HERO ──────────────────────────────────────────────────── */}
            <div style={{
                background: 'linear-gradient(135deg, #0D1B2A 0%, #1A3A5C 60%, #1A73E8 100%)',
                padding: '5rem 1.5rem 4rem',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden',
            }}>
                {/* Background circles */}
                <div style={{ position:'absolute', top:-80, right:-80, width:300, height:300, borderRadius:'50%', background:'rgba(26,115,232,0.15)', pointerEvents:'none' }} />
                <div style={{ position:'absolute', bottom:-60, left:-60, width:250, height:250, borderRadius:'50%', background:'rgba(124,58,237,0.12)', pointerEvents:'none' }} />

                {/* Logo */}
                <div style={{ display:'inline-flex', alignItems:'center', gap:10, marginBottom:28 }}>
                    <div style={{ width:48, height:48, background:'#1A73E8', borderRadius:14, display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 4px 20px rgba(26,115,232,0.5)' }}>
                        <span style={{ color:'white', fontWeight:900, fontSize:22 }}>C</span>
                    </div>
                    <span style={{ fontWeight:900, fontSize:'1.75rem', color:'white', letterSpacing:-0.5 }}>
                        Click<span style={{ color:'#60A5FA' }}>Event</span>
                    </span>
                </div>

                {/* Headline */}
                <h1 style={{
                    color: 'white',
                    fontWeight: 900,
                    fontSize: 'clamp(2rem, 5vw, 3.5rem)',
                    lineHeight: 1.15,
                    marginBottom: 16,
                    maxWidth: 700,
                    margin: '0 auto 16px',
                }}>
                    Bienvenue sur la plateforme<br />
                    <span style={{ color:'#60A5FA' }}>N°1 d'evenements</span> au Maroc
                </h1>

                <p style={{
                    color: 'rgba(255,255,255,0.75)',
                    fontSize: '1.1rem',
                    maxWidth: 520,
                    margin: '0 auto 40px',
                    lineHeight: 1.7,
                }}>
                    Decouvrez, reservez et vivez les meilleurs concerts, festivals,
                    conferences et ateliers partout au Maroc.
                </p>

                {/* CTA Buttons */}
                <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
                    <button
                        onClick={handleEnter}
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: 8,
                            background: '#1A73E8', color: 'white',
                            padding: '14px 32px', borderRadius: 999,
                            border: 'none', cursor: 'pointer',
                            fontWeight: 800, fontSize: '1rem',
                            boxShadow: '0 6px 24px rgba(26,115,232,0.5)',
                            transition: '0.2s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'none'}
                    >
                        Explorer les evenements <ArrowRight size={18} />
                    </button>
                    <button
                        onClick={() => { localStorage.setItem('visited','1'); navigate('/register'); }}
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: 8,
                            background: 'rgba(255,255,255,0.12)', color: 'white',
                            padding: '14px 28px', borderRadius: 999,
                            border: '2px solid rgba(255,255,255,0.3)', cursor: 'pointer',
                            fontWeight: 700, fontSize: '1rem',
                            transition: '0.2s', backdropFilter: 'blur(8px)',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
                    >
                        Creer un compte gratuit
                    </button>
                </div>

                {/* Images grid */}
                <div style={{ display:'flex', gap:12, justifyContent:'center', marginTop:48, flexWrap:'wrap' }}>
                    {IMGS.map((src, i) => (
                        <div key={i} style={{
                            width: 110, height: 130,
                            borderRadius: 20, overflow:'hidden',
                            boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                            transform: i % 2 === 0 ? 'translateY(0)' : 'translateY(16px)',
                            transition: '0.3s', flexShrink: 0,
                        }}>
                            <img src={src} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                        </div>
                    ))}
                </div>
            </div>

            {/* ── STATS ─────────────────────────────────────────────────── */}
            <div style={{ background:'white', padding:'2.5rem 1.5rem', borderBottom:'1px solid #e8f0fe' }}>
                <div style={{ maxWidth:900, margin:'0 auto', display:'flex', justifyContent:'center', gap:'4rem', flexWrap:'wrap' }}>
                    {[
                        ['500+',  'Evenements'],
                        ['50 000+', 'Participants'],
                        ['10+',   'Categories'],
                        ['100%',  'Securise'],
                    ].map(([n, l]) => (
                        <div key={l} style={{ textAlign:'center' }}>
                            <div style={{ fontWeight:900, fontSize:'2rem', color:'#1A73E8' }}>{n}</div>
                            <div style={{ color:'#9ca3af', fontSize:'0.875rem', fontWeight:600 }}>{l}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── FEATURES ──────────────────────────────────────────────── */}
            <div style={{ padding:'4rem 1.5rem', maxWidth:1100, margin:'0 auto', width:'100%' }}>
                <h2 style={{ textAlign:'center', fontWeight:800, fontSize:'clamp(1.4rem,3vw,2rem)', color:'#1A1A2E', marginBottom:8 }}>
                    Pourquoi choisir ClickEvent ?
                </h2>
                <p style={{ textAlign:'center', color:'#9ca3af', marginBottom:'3rem', fontSize:'0.95rem' }}>
                    Une experience complete de la decouverte a l'entree
                </p>

                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'1.5rem' }}>
                    {FEATURES.map((f, i) => (
                        <div key={i} style={{
                            background:'white', borderRadius:20, padding:'1.75rem 1.25rem',
                            boxShadow:'0 4px 24px rgba(26,115,232,0.08)',
                            border:'1px solid #e8f0fe', textAlign:'center',
                            transition:'0.3s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 8px 32px rgba(26,115,232,0.15)'; }}
                        onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='0 4px 24px rgba(26,115,232,0.08)'; }}
                        >
                            <div style={{ width:52, height:52, borderRadius:14, background:f.bg, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
                                {f.icon}
                            </div>
                            <h3 style={{ fontWeight:700, fontSize:'1rem', color:'#1A1A2E', marginBottom:8 }}>{f.title}</h3>
                            <p style={{ color:'#9ca3af', fontSize:'0.82rem', lineHeight:1.6 }}>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── CTA FINAL ─────────────────────────────────────────────── */}
            <div style={{ padding:'3rem 1.5rem', background:'white', marginTop:'auto' }}>
                <div style={{
                    maxWidth:700, margin:'0 auto', textAlign:'center',
                    background:'linear-gradient(135deg,#1A73E8,#7C3AED)',
                    borderRadius:28, padding:'3rem 2rem',
                    position:'relative', overflow:'hidden',
                }}>
                    <div style={{ position:'absolute', top:-40, right:-40, width:180, height:180, borderRadius:'50%', background:'rgba(255,255,255,0.07)' }} />
                    <h2 style={{ color:'white', fontWeight:900, fontSize:'clamp(1.3rem,3vw,1.8rem)', marginBottom:12, position:'relative' }}>
                        Pret a vivre votre prochain evenement ?
                    </h2>
                    <p style={{ color:'rgba(255,255,255,0.8)', marginBottom:28, fontSize:'0.95rem', position:'relative' }}>
                        Rejoignez des milliers de participants et decouvrez les meilleurs evenements du Maroc.
                    </p>
                    <button
                        onClick={handleEnter}
                        style={{
                            display:'inline-flex', alignItems:'center', gap:8,
                            background:'white', color:'#1A73E8',
                            padding:'13px 32px', borderRadius:999,
                            border:'none', cursor:'pointer',
                            fontWeight:800, fontSize:'0.95rem',
                            position:'relative', transition:'0.2s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.transform='translateY(-2px)'}
                        onMouseLeave={e => e.currentTarget.style.transform='none'}
                    >
                        Commencer maintenant <ArrowRight size={16} />
                    </button>
                </div>
            </div>

            {/* ── FOOTER ────────────────────────────────────────────────── */}
            <div style={{ background:'#0D1B2A', padding:'1.5rem', textAlign:'center' }}>
                <p style={{ color:'rgba(255,255,255,0.4)', fontSize:'0.8rem' }}>
                    &copy; 2026 ClickEvent — KHATIB Najat — Tous droits reserves
                </p>
            </div>

            <style>{`
                @keyframes fadeUp {
                    from { opacity:0; transform:translateY(20px); }
                    to   { opacity:1; transform:translateY(0); }
                }
            `}</style>
        </div>
    );
}
