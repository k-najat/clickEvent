import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, ChevronRight, Star, ArrowRight, TicketIcon, PartyPopper } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import RecommendationsSection from '../components/RecommendationsSection';
import EventCard from '../components/EventCard';

// ── Category pills with images ────────────────────────────────────────────────
const CATEGORIES = [
    { label: 'Musique',    img: 'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=300', value: 'Musique'    },
    { label: 'Sport',      img: 'https://images.pexels.com/photos/46798/the-ball-stadion-football-the-pitch-46798.jpeg?auto=compress&cs=tinysrgb&w=300', value: 'Sport'      },
    { label: 'Tech',       img: 'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=300', value: 'Tech'       },
    { label: 'Festivals',  img: 'https://images.pexels.com/photos/1540406/pexels-photo-1540406.jpeg?auto=compress&cs=tinysrgb&w=300', value: 'Festivals' },
    { label: 'Conférence', img: 'https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg?auto=compress&cs=tinysrgb&w=300', value: 'Conférence'},
    { label: 'Workshop',   img: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=300', value: 'Workshop'  },
];

// ── Hero images grid ──────────────────────────────────────────────────────────
const HERO_IMGS = [
    'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=600',
];

export default function Home() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [events,   setEvents]   = useState([]);
    const [loading,  setLoading]  = useState(true);
    const [search,   setSearch]   = useState('');
    const [location, setLocation] = useState('');

    useEffect(() => {
        console.log("Fetching events from API...");
        api.get('/events')
            .then(r => {
                console.log("Events received from API:", r.data);
                setEvents(r.data);
            })
            .catch(err => {
                console.error("Error fetching events:", err);
                alert("Erreur lors de la récupération des événements: " + err.message);
            })
            .finally(() => setLoading(false));
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        navigate(`/explore?search=${search}&location=${location}`);
    };

    const popular = events.slice(0, 8); // Show first 8 events in popular

    return (
        <div style={{ background: '#F8FAFF', minHeight: '100vh' }}>

            {/* ══ HERO ════════════════════════════════════════════════════════ */}
            <section style={{ background: 'white', padding: '4rem 1.5rem 3rem' }}>
                <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'center' }}>

                    {/* Left */}
                    <div>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#EBF3FE', padding: '6px 14px', borderRadius: 999, marginBottom: 20 }}>
                            <span style={{ width: 8, height: 8, background: '#1A73E8', borderRadius: '50%', display: 'inline-block' }} />
                            <span style={{ color: '#1A73E8', fontWeight: 600, fontSize: '0.8rem' }}>Plateforme N°1 au Maroc</span>
                        </div>

                        <h1 style={{ fontSize: 'clamp(2rem,4vw,3.2rem)', fontWeight: 900, lineHeight: 1.15, color: '#1A1A2E', marginBottom: 16 }}>
                            Découvrez les<br />
                            <span style={{ color: '#1A73E8' }}>Meilleurs Événements</span><br />
                            Au Maroc
                        </h1>

                        <p style={{ color: '#6b7280', fontSize: '1rem', lineHeight: 1.7, marginBottom: 32, maxWidth: 420 }}>
                            Réservez des billets pour des concerts, festivals, ateliers et conférences. Votre prochain souvenir mémorable commence ici.
                        </p>

                        {/* Search bar */}
                        <form onSubmit={handleSearch}
                            style={{ display: 'flex', gap: 0, background: 'white', border: '2px solid #e8f0fe', borderRadius: 999, padding: '6px 6px 6px 0', boxShadow: '0 4px 24px rgba(26,115,232,0.10)', flexWrap: 'wrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', padding: '0 16px', flex: 1, minWidth: 140 }}>
                                <Search size={16} style={{ color: '#9ca3af', marginRight: 8, flexShrink: 0 }} />
                                <input
                                    type="text"
                                    placeholder="Rechercher un événement..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.9rem', color: '#374151', background: 'transparent' }}
                                />
                            </div>
                            <div style={{ width: 1, background: '#e8f0fe', margin: '8px 0' }} />
                            <div style={{ display: 'flex', alignItems: 'center', padding: '0 16px', flex: 1, minWidth: 120 }}>
                                <MapPin size={16} style={{ color: '#9ca3af', marginRight: 8, flexShrink: 0 }} />
                                <input
                                    type="text"
                                    placeholder="Ville..."
                                    value={location}
                                    onChange={e => setLocation(e.target.value)}
                                    style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.9rem', color: '#374151', background: 'transparent' }}
                                />
                            </div>
                            <button type="submit" className="btn-primary" style={{ borderRadius: 999, padding: '10px 24px', fontSize: '0.875rem' }}>
                                <Search size={15} /> Rechercher
                            </button>
                        </form>

                        {/* Stats */}
                        <div style={{ display: 'flex', gap: '2rem', marginTop: 32 }}>
                            {[['500+','Événements'],['50K+','Participants'],['100+','Villes']].map(([n,l]) => (
                                <div key={l}>
                                    <div style={{ fontWeight: 800, fontSize: '1.4rem', color: '#1A73E8' }}>{n}</div>
                                    <div style={{ color: '#9ca3af', fontSize: '0.8rem' }}>{l}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right — image grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }} className="hidden md:grid">
                        {HERO_IMGS.map((src, i) => (
                            <div key={i} style={{
                                borderRadius: i === 0 ? '1.5rem 1.5rem 0.5rem 1.5rem' : i === 1 ? '1.5rem 1.5rem 1.5rem 0.5rem' : i === 2 ? '1.5rem 0.5rem 1.5rem 1.5rem' : '0.5rem 1.5rem 1.5rem 1.5rem',
                                overflow: 'hidden',
                                height: i % 2 === 0 ? 180 : 155,
                                marginTop: i % 2 !== 0 ? 20 : 0,
                                boxShadow: '0 8px 24px rgba(26,115,232,0.12)'
                            }}>
                                <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══ CATEGORIES ═══════════════════════════════════════════════════ */}
            <section style={{ padding: '3rem 1.5rem', maxWidth: 1200, margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
                    <div>
                        <h2 className="section-title">Catégories</h2>
                        <p style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: 8 }}>Explorez nos événements par catégorie</p>
                    </div>
                    <Link to="/explore" style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#1A73E8', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none' }}>
                        Voir tout <ArrowRight size={15} />
                    </Link>
                </div>

                <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: 8 }}>
                    {CATEGORIES.map(cat => (
                        <Link key={cat.value} to={`/explore?category=${cat.value}`}
                            style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                            <div style={{ width: 90, height: 110, borderRadius: '2.5rem', overflow: 'hidden', boxShadow: '0 4px 16px rgba(26,115,232,0.12)', transition: 'transform 0.2s', border: '3px solid transparent' }}
                                onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; e.currentTarget.style.borderColor = '#1A73E8'; }}
                                onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)';    e.currentTarget.style.borderColor = 'transparent'; }}>
                                <img src={cat.img} alt={cat.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                            <span style={{ fontWeight: 600, fontSize: '0.8rem', color: '#374151' }}>{cat.label}</span>
                        </Link>
                    ))}
                </div>
            </section>

            {/* ══ RECOMMENDATIONS ══════════════════════════════════════════════ */}
            <RecommendationsSection />

            {/* ══ POPULAR EVENTS ═══════════════════════════════════════════════ */}
            <section style={{ padding: '1rem 1.5rem 3rem', maxWidth: 1200, margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
                    <div>
                        <h2 className="section-title">Événements Populaires</h2>
                        <p style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: 8 }}>Les plus réservés du moment</p>
                    </div>
                    <Link to="/explore" style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#1A73E8', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none' }}>
                        Tous les événements <ChevronRight size={15} />
                    </Link>
                </div>

                {loading ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: '1.5rem' }}>
                        {[1,2,3,4].map(i => (
                            <div key={i} style={{ height: 320, background: 'white', borderRadius: 24, animation: 'pulse 1.5s infinite' }} />
                        ))}
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: '1.5rem' }}>
                        {popular.map(event => <EventCard key={event.id} event={event} />)}
                    </div>
                )}
            </section>

            {/* ══ HOW IT WORKS ══════════════════════════════════════════════════ */}
            <section style={{ background: 'white', padding: '3rem 1.5rem' }}>
                <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
                    <h2 className="section-title" style={{ display: 'block', marginBottom: 6 }}>Comment ça marche ?</h2>
                    <p style={{ color: '#6b7280', marginBottom: '2.5rem', fontSize: '0.9rem' }}>Réservez votre événement en 3 étapes simples</p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '2rem' }}>
                        {[
                            { step: '01', title: 'Cherchez',  desc: 'Parcourez des milliers d\'événements par catégorie ou localisation.', color: '#EBF3FE', iconBg: '#1A73E8', icon: <Search size={22} color="white" /> },
                            { step: '02', title: 'Réservez',  desc: 'Choisissez votre billet et confirmez votre réservation en quelques clics.', color: '#FEF3C7', iconBg: '#D97706', icon: <TicketIcon size={22} color="white" /> },
                            { step: '03', title: 'Profitez',  desc: 'Téléchargez votre billet PDF avec QR code et présentez-vous à l\'entrée.', color: '#D1FAE5', iconBg: '#059669', icon: <PartyPopper size={22} color="white" /> },
                        ].map(s => (
                            <div key={s.step} style={{ background: s.color, borderRadius: 24, padding: '2rem 1.5rem', textAlign: 'center' }}>
                                <div style={{ width: 52, height: 52, borderRadius: 16, background: s.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                                    {s.icon}
                                </div>
                                <div style={{ fontWeight: 800, color: s.iconBg, fontSize: '0.75rem', letterSpacing: 2, marginBottom: 6 }}>ÉTAPE {s.step}</div>
                                <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 8 }}>{s.title}</h3>
                                <p style={{ color: '#6b7280', fontSize: '0.875rem', lineHeight: 1.6 }}>{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══ CTA BANNER ════════════════════════════════════════════════════ */}
            <section style={{ padding: '3rem 1.5rem' }}>
                <div style={{ maxWidth: 1200, margin: '0 auto', background: 'linear-gradient(135deg, #1A73E8 0%, #1557B0 100%)', borderRadius: 32, padding: '3rem 2rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, background: 'rgba(255,255,255,0.06)', borderRadius: '50%' }} />
                    <div style={{ position: 'absolute', bottom: -30, left: -30, width: 150, height: 150, background: 'rgba(255,255,255,0.06)', borderRadius: '50%' }} />
                    <h2 style={{ color: 'white', fontWeight: 900, fontSize: 'clamp(1.4rem,3vw,2.2rem)', marginBottom: 12, position: 'relative' }}>
                        Prêt à vivre une expérience inoubliable ?
                    </h2>
                    <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 28, fontSize: '0.95rem', position: 'relative' }}>
                        Rejoignez plus de 50 000 participants et découvrez les meilleurs événements du Maroc.
                    </p>
                    <Link to="/explore" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'white', color: '#1A73E8', padding: '12px 32px', borderRadius: 999, fontWeight: 700, textDecoration: 'none', position: 'relative', transition: '0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
                        Explorer les événements <ArrowRight size={16} />
                    </Link>
                </div>
            </section>

            {/* ══ FOOTER ════════════════════════════════════════════════════════ */}
            <footer style={{ background: '#0D1B2A', color: 'white', padding: '2.5rem 1.5rem' }}>
                <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                            <div style={{ width: 28, height: 28, background: '#1A73E8', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <span style={{ color: 'white', fontWeight: 900, fontSize: 14 }}>C</span>
                            </div>
                            <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>Click<span style={{ color: '#1A73E8' }}>Event</span></span>
                        </div>
                        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>© 2026 ClickEvent — Tous droits réservés.</p>
                    </div>
                    <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                        {[['Accueil','/'],['Explorer','/explore'],['Connexion','/login'],['S\'inscrire','/register']].map(([l,h]) => (
                            <Link key={l} to={h} style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none', fontSize: '0.875rem', transition: '0.2s' }}
                                onMouseEnter={e => e.currentTarget.style.color = 'white'}
                                onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}>
                                {l}
                            </Link>
                        ))}
                    </div>
                </div>
            </footer>
        </div>
    );
}
