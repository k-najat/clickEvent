import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import api from '../services/api';
import { Search, MapPin, SlidersHorizontal, Calendar, Star, ArrowRight, X } from 'lucide-react';

const CATEGORIES = ['Musique','Sport','Tech','Festivals','Conférence','Workshop','Concert'];

export default function Explore() {
    const location   = useLocation();
    const qp         = new URLSearchParams(location.search);

    const [events,        setEvents]        = useState([]);
    const [loading,       setLoading]       = useState(true);
    const [search,        setSearch]        = useState(qp.get('search')   || '');
    const [category,      setCategory]      = useState(qp.get('category') || '');
    const [locationInput, setLocationInput] = useState(qp.get('location') || '');
    const [priceRange,    setPriceRange]    = useState(1000);
    const [sidebarOpen,   setSidebarOpen]   = useState(false);

    useEffect(() => { fetchEvents(); }, [category, search, locationInput, priceRange]);

    const fetchEvents = async () => {
        console.log("Explore fetching events... params:", { search, categorie: category, location: locationInput, max_price: priceRange });
        setLoading(true);
        try {
            const r = await api.get('/events', { params: { search, categorie: category, location: locationInput, max_price: priceRange } });
            console.log("Explore received events:", r.data);
            setEvents(r.data);
        } catch (e) { 
            console.error("Explore error fetching events:", e); 
            alert("Erreur Explore: " + e.message);
        }
        finally { setLoading(false); }
    };

    const handleSearch = (e) => { e.preventDefault(); fetchEvents(); };
    const clearFilters = () => { setSearch(''); setCategory(''); setLocationInput(''); setPriceRange(1000); setTimeout(fetchEvents, 50); };

    return (
        <div style={{ minHeight: '100vh', background: '#F8FAFF' }}>

            {/* ── Header search bar ── */}
            <div style={{ background: 'white', borderBottom: '1px solid #e8f0fe', padding: '1.25rem 1.5rem' }}>
                <div style={{ maxWidth: 1200, margin: '0 auto' }}>
                    <h1 style={{ fontWeight: 800, fontSize: '1.4rem', color: '#1A1A2E', marginBottom: '1rem' }}>
                        Explorer les <span style={{ color: '#1A73E8' }}>Événements</span>
                    </h1>
                    <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
                            <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher..."
                                style={{ width: '100%', padding: '10px 14px 10px 40px', border: '2px solid #e8f0fe', borderRadius: 12, fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                                onFocus={e => e.target.style.borderColor='#1A73E8'} onBlur={e => e.target.style.borderColor='#e8f0fe'} />
                        </div>
                        <div style={{ minWidth: 160, position: 'relative' }}>
                            <MapPin size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                            <input value={locationInput} onChange={e => setLocationInput(e.target.value)} placeholder="Ville..."
                                style={{ width: '100%', padding: '10px 14px 10px 40px', border: '2px solid #e8f0fe', borderRadius: 12, fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                                onFocus={e => e.target.style.borderColor='#1A73E8'} onBlur={e => e.target.style.borderColor='#e8f0fe'} />
                        </div>
                        <button type="submit" className="btn-primary" style={{ borderRadius: 12, padding: '10px 24px' }}>
                            <Search size={15} /> Rechercher
                        </button>
                        <button type="button" onClick={() => setSidebarOpen(o => !o)}
                            style={{ padding: '10px 16px', border: '2px solid #e8f0fe', borderRadius: 12, background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, color: '#374151', fontSize: '0.875rem' }}>
                            <SlidersHorizontal size={16} /> Filtres
                        </button>
                    </form>

                    {/* Category pills */}
                    <div style={{ display: 'flex', gap: 8, marginTop: '1rem', flexWrap: 'wrap' }}>
                        <button onClick={() => setCategory('')}
                            style={{ padding: '5px 16px', borderRadius: 999, border: '2px solid', borderColor: category === '' ? '#1A73E8' : '#e8f0fe', background: category === '' ? '#1A73E8' : 'white', color: category === '' ? 'white' : '#374151', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', transition: '0.2s' }}>
                            Tous
                        </button>
                        {CATEGORIES.map(cat => (
                            <button key={cat} onClick={() => setCategory(cat)}
                                style={{ padding: '5px 16px', borderRadius: 999, border: '2px solid', borderColor: category === cat ? '#1A73E8' : '#e8f0fe', background: category === cat ? '#1A73E8' : 'white', color: category === cat ? 'white' : '#374151', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', transition: '0.2s' }}>
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div style={{ maxWidth: 1200, margin: '0 auto', padding: '1.5rem', display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>

                {/* ── Sidebar filters ── */}
                {sidebarOpen && (
                    <aside style={{ width: 260, flexShrink: 0, background: 'white', borderRadius: 20, border: '1px solid #e8f0fe', padding: '1.5rem', boxShadow: '0 4px 24px rgba(26,115,232,0.08)', position: 'sticky', top: 80 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                            <h3 style={{ fontWeight: 700, fontSize: '1rem', color: '#1A1A2E' }}>Filtres</h3>
                            <button onClick={clearFilters} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1A73E8', fontWeight: 600, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                                <X size={13} /> Effacer
                            </button>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <h4 style={{ fontWeight: 700, fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1, marginBottom: '0.75rem' }}>Catégorie</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                {['', ...CATEGORIES].map(cat => (
                                    <label key={cat || 'all'} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.875rem', color: category === cat ? '#1A73E8' : '#374151', fontWeight: category === cat ? 700 : 400 }}>
                                        <input type="radio" name="category" checked={category === cat} onChange={() => setCategory(cat)} style={{ accentColor: '#1A73E8' }} />
                                        {cat || 'Tous les événements'}
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h4 style={{ fontWeight: 700, fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1, marginBottom: '0.75rem' }}>Prix max : {priceRange} DH</h4>
                            <input type="range" min="0" max="1000" step="50" value={priceRange}
                                onChange={e => setPriceRange(e.target.value)} onMouseUp={fetchEvents}
                                style={{ width: '100%', accentColor: '#1A73E8' }} />
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#9ca3af', marginTop: 4 }}>
                                <span>0 DH</span><span>1000 DH</span>
                            </div>
                        </div>
                    </aside>
                )}

                {/* ── Events grid ── */}
                <main style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
                            <span style={{ fontWeight: 700, color: '#1A1A2E' }}>{events.length}</span> événement{events.length !== 1 ? 's' : ''} trouvé{events.length !== 1 ? 's' : ''}
                        </p>
                    </div>

                    {loading ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: '1.25rem' }}>
                            {[1,2,3,4,6].map(i => <div key={i} style={{ height: 320, background: 'white', borderRadius: 20, opacity: 0.6 }} />)}
                        </div>
                    ) : events.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'white', borderRadius: 24, border: '1px solid #e8f0fe' }}>
                            <div style={{ fontSize: '3rem', marginBottom: 12 }}>&#128269;</div>
                            <h3 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#1A1A2E', marginBottom: 6 }}>Aucun événement trouvé</h3>
                            <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginBottom: 20 }}>Essayez d'ajuster vos filtres.</p>
                            <button onClick={clearFilters} className="btn-primary" style={{ borderRadius: 12 }}>Effacer les filtres</button>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: '1.25rem' }}>
                            {events.map(event => <EventCard key={event.id} event={event} />)}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

function EventCard({ event }) {
    const date   = new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    const isPast = event.status === 'fermer';
    return (
        <Link to={`/events/${event.id}`} style={{ textDecoration: 'none' }}>
            <div style={{ background: 'white', borderRadius: 20, overflow: 'hidden', boxShadow: '0 4px 24px rgba(26,115,232,0.08)', border: '1px solid #e8f0fe', transition: 'all 0.3s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(26,115,232,0.15)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 24px rgba(26,115,232,0.08)'; }}>
                <div style={{ position: 'relative', height: 175, overflow: 'hidden' }}>
                    <img src={event.image || 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400&q=80'} alt={event.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', top: 10, right: 10, background: isPast ? '#6b7280' : '#1A73E8', color: 'white', padding: '3px 12px', borderRadius: 999, fontWeight: 700, fontSize: '0.78rem' }}>
                        {event.prix === 0 ? 'Gratuit' : `${event.prix} DH`}
                    </div>
                    {isPast && <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ background: 'rgba(0,0,0,0.7)', color: 'white', padding: '6px 16px', borderRadius: 999, fontWeight: 700, fontSize: '0.8rem' }}>Terminé</span>
                    </div>}
                </div>
                <div style={{ padding: '1rem 1.1rem 1.1rem' }}>
                    <span style={{ background: '#EBF3FE', color: '#1A73E8', fontSize: '0.68rem', fontWeight: 700, padding: '2px 10px', borderRadius: 999, textTransform: 'uppercase' }}>{event.categorie}</span>
                    <h3 style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1A1A2E', margin: '7px 0 5px', lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{event.title}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#9ca3af', fontSize: '0.78rem', marginBottom: 3 }}><Calendar size={12} />{date}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#9ca3af', fontSize: '0.78rem', marginBottom: 10 }}><MapPin size={12} /><span style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{event.lieu || 'Maroc'}</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f3f4f6', paddingTop: 8 }}>
                        {event.average_rating > 0
                            ? <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.78rem', fontWeight: 600, color: '#374151' }}><Star size={12} style={{ color: '#FFC107', fill: '#FFC107' }} />{Number(event.average_rating).toFixed(1)}</span>
                            : <span />}
                        <span style={{ color: '#1A73E8', fontWeight: 700, fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 3 }}>Détails <ArrowRight size={12} /></span>
                    </div>
                </div>
            </div>
        </Link>
    );
}
