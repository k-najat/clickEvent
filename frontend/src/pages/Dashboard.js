import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import {
    LayoutDashboard, Calendar, Users, Ticket,
    Trash2, Edit, Plus, X, Upload, Sparkles,
    DollarSign, ChevronRight, LogOut, Menu,
    AlertTriangle, Star, MessageSquare
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const EMPTY_FORM = {
    title: '', description: '', prix: '', date: '',
    categorie: 'Concert', capacite: '', lieu: '', status: 'ouvert', image: null
};

const MENU = [
    { key: 'stats',        label: 'Tableau de bord', icon: <LayoutDashboard size={18} /> },
    { key: 'events',       label: 'Événements',       icon: <Calendar size={18} /> },
    { key: 'reservations', label: 'Réservations',     icon: <Ticket size={18} /> },
    { key: 'users',        label: 'Clients',          icon: <Users size={18} /> },
    { key: 'reviews',      label: 'Avis',             icon: <Star size={18} /> },
];

export default function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [page,         setPage]         = useState('stats');
    const [sidebarOpen,  setSidebarOpen]  = useState(true);
    const [stats,        setStats]        = useState(null);
    const [events,       setEvents]       = useState([]);
    const [reservations, setReservations] = useState([]);
    const [users,        setUsers]        = useState([]);
    const [reviews,      setReviews]      = useState([]);
    const [loading,      setLoading]      = useState(true);
    const [showModal,    setShowModal]    = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);
    const [formData,     setFormData]     = useState(EMPTY_FORM);
    const [submitting,   setSubmitting]   = useState(false);
    const [error,        setError]        = useState('');
    const [keywords,     setKeywords]     = useState('');
    const [aiLoading,    setAiLoading]    = useState(false);
    const [confirmDel,   setConfirmDel]   = useState(null); // { type, id, label }

    useEffect(() => { fetchAll(); }, []);

    const fetchAll = async () => {
        console.log('&#128202; Fetching all admin data...');
        setLoading(true);
        try {
            // Appels indépendants — si l'un échoue, les autres continuent
            const [s, e, r, u, rv] = await Promise.allSettled([
                api.get('/admin/stats'),
                api.get('/events'),
                api.get('/admin/reservations'),
                api.get('/admin/users'),
                api.get('/admin/reviews'),
            ]);
            
            console.log('&#128200; Stats response:', s);
            console.log('&#127919; Events response:', e);
            
            if (s.status  === 'fulfilled') setStats(s.value.data);
            if (e.status  === 'fulfilled') setEvents(e.value.data);
            if (r.status  === 'fulfilled') setReservations(r.value.data);
            if (u.status  === 'fulfilled') setUsers(u.value.data);
            if (rv.status === 'fulfilled') setReviews(rv.value.data);

            // Si stats a échoué, on met un objet vide pour débloquer l'affichage
            if (s.status !== 'fulfilled') {
                setStats({ revenus_totaux: 0, nb_reservations: 0, nb_evenements: 0, nb_clients: 0, evenements_populaires: [] });
            }
        } catch (err) {
            console.error('fetchAll error:', err);
            setStats({ revenus_totaux: 0, nb_reservations: 0, nb_evenements: 0, nb_clients: 0, evenements_populaires: [] });
        } finally {
            setLoading(false);
        }
    };

    // ── AI generate ──────────────────────────────────────────────────────────
    const handleAiGenerate = async () => {
        if (!keywords.trim()) return;
        setAiLoading(true);
        try {
            const res = await api.post('/ai/generate-description', { keywords });
            setFormData(f => ({ ...f, description: res.data.description }));
            setKeywords('');
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur IA');
        } finally { setAiLoading(false); }
    };

    // ── Event CRUD ────────────────────────────────────────────────────────────
    const openCreate = () => { setEditingEvent(null); setFormData(EMPTY_FORM); setError(''); setShowModal(true); };
    const openEdit   = (ev) => {
        setEditingEvent(ev);
        setFormData({ title: ev.title||'', description: ev.description||'', prix: ev.prix||'', date: ev.date ? ev.date.slice(0,16) : '', categorie: ev.categorie||'Concert', capacite: ev.capacite||'', lieu: ev.lieu||'', status: ev.status||'ouvert', image: null });
        setError(''); setShowModal(true);
    };

    const handleSubmitEvent = async (e) => {
        e.preventDefault();
        setSubmitting(true); setError('');
        const data = new FormData();
        Object.entries(formData).forEach(([k, v]) => { if (v !== null && v !== '') data.append(k, v); });
        try {
            if (editingEvent) { data.append('_method','PUT'); await api.post(`/events/${editingEvent.id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }); }
            else { await api.post('/events', data, { headers: { 'Content-Type': 'multipart/form-data' } }); }
            setShowModal(false); fetchAll();
        } catch (err) { setError(err.response?.data?.message || 'Erreur.'); }
        finally { setSubmitting(false); }
    };

    // ── Confirm delete ────────────────────────────────────────────────────────
    const confirmDelete = (type, id, label) => setConfirmDel({ type, id, label });

    const doDelete = async () => {
        if (!confirmDel) return;
        const { type, id } = confirmDel;
        try {
            if (type === 'event')       await api.delete(`/events/${id}`);
            if (type === 'reservation') await api.delete(`/admin/reservations/${id}`);
            if (type === 'user')        await api.delete(`/admin/users/${id}`);
            if (type === 'review')      await api.delete(`/admin/reviews/${id}`);
            setConfirmDel(null);
            fetchAll();
        } catch (err) { alert(err.response?.data?.message || 'Erreur.'); }
    };

    const handleLogout = async () => { await logout(); navigate('/login'); };

    // ── Styles ────────────────────────────────────────────────────────────────
    const S = {
        sidebar: { width: sidebarOpen ? 240 : 64, minHeight: '100vh', background: 'white', borderRight: '1px solid #e8f0fe', transition: 'width 0.25s', display: 'flex', flexDirection: 'column', flexShrink: 0, boxShadow: '2px 0 12px rgba(26,115,232,0.06)' },
        menuBtn: (active) => ({ display: 'flex', alignItems: 'center', gap: 12, padding: sidebarOpen ? '11px 20px' : '11px 0', justifyContent: sidebarOpen ? 'flex-start' : 'center', background: active ? '#EBF3FE' : 'none', border: 'none', cursor: 'pointer', borderRadius: 12, margin: '2px 8px', color: active ? '#1A73E8' : '#6b7280', fontWeight: active ? 700 : 500, fontSize: '0.875rem', transition: '0.15s', width: sidebarOpen ? 'calc(100% - 16px)' : 48 }),
        th: { padding: '10px 14px', textAlign: 'left', fontWeight: 700, fontSize: '0.72rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.8 },
        td: { padding: '12px 14px', fontSize: '0.875rem', color: '#374151', borderTop: '1px solid #f3f4f6' },
        badge: (color) => ({ padding: '3px 10px', borderRadius: 999, fontWeight: 600, fontSize: '0.72rem', background: color === 'green' ? '#D1FAE5' : color === 'red' ? '#FEE2E2' : '#EBF3FE', color: color === 'green' ? '#065F46' : color === 'red' ? '#DC2626' : '#1A73E8' }),
    };

    if (loading && !stats) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFF' }}>
            <div style={{ width: 40, height: 40, border: '4px solid #1A73E8', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
    );

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#F8FAFF' }}>

            {/* ══ SIDEBAR ══════════════════════════════════════════════════════ */}
            <aside style={S.sidebar}>
                {/* Logo */}
                <div style={{ padding: '20px 16px 12px', display: 'flex', alignItems: 'center', justifyContent: sidebarOpen ? 'space-between' : 'center', borderBottom: '1px solid #e8f0fe' }}>
                    {sidebarOpen && (
                        <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#1A73E8' }}>
                            Click<span style={{ color: '#1A1A2E' }}>Event</span>
                        </span>
                    )}
                    <button onClick={() => setSidebarOpen(o => !o)}
                        style={{ background: '#EBF3FE', border: 'none', cursor: 'pointer', borderRadius: 8, padding: 6, color: '#1A73E8' }}>
                        <Menu size={18} />
                    </button>
                </div>

                {/* Admin info */}
                {sidebarOpen && (
                    <div style={{ margin: '12px 12px 8px', background: '#F8FAFF', borderRadius: 12, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10, border: '1px solid #e8f0fe' }}>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#1A73E8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'white', fontSize: 14, flexShrink: 0 }}>
                            {user?.nom?.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ overflow: 'hidden' }}>
                            <div style={{ color: '#1A1A2E', fontWeight: 600, fontSize: '0.8rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.nom}</div>
                            <div style={{ color: '#1A73E8', fontSize: '0.7rem', fontWeight: 600 }}>Administrateur</div>
                        </div>
                    </div>
                )}

                {/* Menu items */}
                <nav style={{ flex: 1, padding: '0 0 12px' }}>
                    {MENU.map(m => (
                        <button key={m.key} onClick={() => setPage(m.key)} style={S.menuBtn(page === m.key)}>
                            <span style={{ flexShrink: 0 }}>{m.icon}</span>
                            {sidebarOpen && <span>{m.label}</span>}
                        </button>
                    ))}
                </nav>

                {/* Logout */}
                <div style={{ padding: '8px 0 16px', borderTop: '1px solid #e8f0fe' }}>
                    <button onClick={handleLogout}
                        style={{ display: 'flex', alignItems: 'center', gap: 12, padding: sidebarOpen ? '10px 20px' : '10px 0', justifyContent: sidebarOpen ? 'flex-start' : 'center', background: 'none', border: 'none', cursor: 'pointer', borderRadius: 10, margin: '6px 8px 0', color: '#9ca3af', fontSize: '0.875rem', fontWeight: 500, width: sidebarOpen ? 'calc(100% - 16px)' : 48, transition: '0.15s' }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#FEE2E2'; e.currentTarget.style.color = '#DC2626'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#9ca3af'; }}>
                        <LogOut size={18} />
                        {sidebarOpen && <span>Déconnexion</span>}
                    </button>
                </div>
            </aside>

            {/* ══ MAIN ═════════════════════════════════════════════════════════ */}
            <main style={{ flex: 1, overflow: 'auto' }}>
                <div style={{ padding: '2rem' }}>

                    {/* ── STATS ── */}
                    {page === 'stats' && stats && (
                        <>
                            <h1 style={{ fontWeight: 800, fontSize: '1.4rem', color: '#1A1A2E', marginBottom: '1.5rem' }}>Tableau de bord</h1>

                            {/* Stat cards */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '1rem', marginBottom: '2rem' }}>
                                {[
                                    { label: 'Revenus', value: `${Number(stats.revenus_totaux).toLocaleString('fr-FR')} DH`, icon: <DollarSign size={20} />, color: '#1A73E8', bg: '#EBF3FE' },
                                    { label: 'Réservations', value: stats.nb_reservations, icon: <Ticket size={20} />, color: '#059669', bg: '#D1FAE5' },
                                    { label: 'Événements', value: stats.nb_evenements, icon: <Calendar size={20} />, color: '#7C3AED', bg: '#EDE9FE' },
                                    { label: 'Clients', value: stats.nb_clients, icon: <Users size={20} />, color: '#D97706', bg: '#FEF3C7' },
                                ].map(c => (
                                    <div key={c.label} style={{ background: 'white', borderRadius: 20, padding: '1.25rem', boxShadow: '0 4px 24px rgba(26,115,232,0.08)', display: 'flex', alignItems: 'center', gap: 16 }}>
                                        <div style={{ width: 48, height: 48, borderRadius: 14, background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: c.color, flexShrink: 0 }}>
                                            {c.icon}
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 600 }}>{c.label}</div>
                                            <div style={{ fontWeight: 800, fontSize: '1.4rem', color: '#1A1A2E' }}>{c.value}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Chart */}
                            <div style={{ background: 'white', borderRadius: 20, padding: '1.5rem', boxShadow: '0 4px 24px rgba(26,115,232,0.08)' }}>
                                <h3 style={{ fontWeight: 700, marginBottom: '1rem', color: '#1A1A2E' }}>Événements populaires</h3>
                                {stats.evenements_populaires?.length > 0 ? (
                                    <Bar
                                        data={{ labels: stats.evenements_populaires.map(e => e.title.slice(0,20)+'…'), datasets: [{ label: 'Réservations', data: stats.evenements_populaires.map(e => e.reservations_count), backgroundColor: '#1A73E8', borderRadius: 8 }] }}
                                        options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true }, x: { grid: { display: false } } } }}
                                    />
                                ) : <p style={{ color: '#9ca3af', textAlign: 'center', padding: '2rem' }}>Aucune donnée</p>}
                            </div>
                        </>
                    )}

                    {/* ── EVENTS ── */}
                    {page === 'events' && (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h1 style={{ fontWeight: 800, fontSize: '1.4rem', color: '#1A1A2E' }}>Gestion des Événements</h1>
                                <button onClick={openCreate} className="btn-primary" style={{ borderRadius: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <Plus size={16} /> Nouvel événement
                                </button>
                            </div>

                            <div style={{ background: 'white', borderRadius: 20, overflow: 'hidden', boxShadow: '0 4px 24px rgba(26,115,232,0.08)' }}>
                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead style={{ background: '#F8FAFF' }}>
                                            <tr>{['Titre','Catégorie','Prix','Date','Statut','Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
                                        </thead>
                                        <tbody>
                                            {events.map(ev => (
                                                <tr key={ev.id}>
                                                    <td style={S.td}><span style={{ fontWeight: 600 }}>{ev.title}</span></td>
                                                    <td style={S.td}><span style={S.badge('blue')}>{ev.categorie}</span></td>
                                                    <td style={S.td}>{ev.prix} DH</td>
                                                    <td style={S.td}>{new Date(ev.date).toLocaleDateString('fr-FR')}</td>
                                                    <td style={S.td}><span style={S.badge(ev.status === 'ouvert' ? 'green' : 'red')}>{ev.status}</span></td>
                                                    <td style={S.td}>
                                                        <div style={{ display: 'flex', gap: 6 }}>
                                                            <button onClick={() => openEdit(ev)} style={{ padding: '6px 8px', borderRadius: 8, border: 'none', background: '#EBF3FE', color: '#1A73E8', cursor: 'pointer' }}><Edit size={14} /></button>
                                                            <button onClick={() => confirmDelete('event', ev.id, ev.title)} style={{ padding: '6px 8px', borderRadius: 8, border: 'none', background: '#FEE2E2', color: '#DC2626', cursor: 'pointer' }}><Trash2 size={14} /></button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            {events.length === 0 && <tr><td colSpan={6} style={{ ...S.td, textAlign: 'center', color: '#9ca3af', padding: '2rem' }}>Aucun événement. Cliquez sur "Nouvel événement" pour commencer!</td></tr>}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}

                    {/* ── RESERVATIONS ── */}
                    {page === 'reservations' && (
                        <>
                            <h1 style={{ fontWeight: 800, fontSize: '1.4rem', color: '#1A1A2E', marginBottom: '1.5rem' }}>Gestion des Réservations</h1>
                            <div style={{ background: 'white', borderRadius: 20, overflow: 'hidden', boxShadow: '0 4px 24px rgba(26,115,232,0.08)' }}>
                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead style={{ background: '#F8FAFF' }}>
                                            <tr>{['Réf. Billet','Client','Événement','Places','Total','Date','Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
                                        </thead>
                                        <tbody>
                                            {reservations.map(r => (
                                                <tr key={r.id}>
                                                    <td style={S.td}><code style={{ background: '#f3f4f6', padding: '2px 6px', borderRadius: 6, fontSize: '0.75rem' }}>{r.ticket_ref}</code></td>
                                                    <td style={S.td}>{r.user?.nom || '—'}</td>
                                                    <td style={S.td}>{r.event?.title?.slice(0,30) || '—'}</td>
                                                    <td style={S.td}>{r.places}</td>
                                                    <td style={S.td}><strong>{r.total_prix} DH</strong></td>
                                                    <td style={S.td}>{new Date(r.created_at).toLocaleDateString('fr-FR')}</td>
                                                    <td style={S.td}>
                                                        <button onClick={() => confirmDelete('reservation', r.id, r.ticket_ref)} style={{ padding: '6px 8px', borderRadius: 8, border: 'none', background: '#FEE2E2', color: '#DC2626', cursor: 'pointer' }}><Trash2 size={14} /></button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {reservations.length === 0 && <tr><td colSpan={7} style={{ ...S.td, textAlign: 'center', color: '#9ca3af', padding: '2rem' }}>Aucune réservation</td></tr>}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}

                    {/* ── USERS ── */}
                    {page === 'users' && (
                        <>
                            <h1 style={{ fontWeight: 800, fontSize: '1.4rem', color: '#1A1A2E', marginBottom: '1.5rem' }}>Gestion des Clients</h1>
                            <div style={{ background: 'white', borderRadius: 20, overflow: 'hidden', boxShadow: '0 4px 24px rgba(26,115,232,0.08)' }}>
                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead style={{ background: '#F8FAFF' }}>
                                            <tr>{['Nom','Email','Réservations','Inscrit le','Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
                                        </thead>
                                        <tbody>
                                            {users.map(u => (
                                                <tr key={u.id}>
                                                    <td style={S.td}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#EBF3FE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1A73E8', fontWeight: 700, fontSize: 13 }}>
                                                                {u.nom?.charAt(0).toUpperCase()}
                                                            </div>
                                                            <span style={{ fontWeight: 600 }}>{u.nom}</span>
                                                        </div>
                                                    </td>
                                                    <td style={{ ...S.td, color: '#6b7280' }}>{u.email}</td>
                                                    <td style={S.td}><span style={S.badge('blue')}>{u.reservations_count} billet{u.reservations_count > 1 ? 's' : ''}</span></td>
                                                    <td style={{ ...S.td, color: '#6b7280' }}>{new Date(u.created_at).toLocaleDateString('fr-FR')}</td>
                                                    <td style={S.td}>
                                                        <button onClick={() => confirmDelete('user', u.id, u.nom)} style={{ padding: '6px 10px', borderRadius: 8, border: 'none', background: '#FEE2E2', color: '#DC2626', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontWeight: 600, fontSize: '0.78rem' }}>
                                                            <Trash2 size={13} /> Supprimer
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {users.length === 0 && <tr><td colSpan={5} style={{ ...S.td, textAlign: 'center', color: '#9ca3af', padding: '2rem' }}>Aucun client</td></tr>}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}

                    {/* ── REVIEWS ── */}
                    {page === 'reviews' && (
                        <>
                            <h1 style={{ fontWeight: 800, fontSize: '1.4rem', color: '#1A1A2E', marginBottom: '1.5rem' }}>
                                Modération des Avis
                                <span style={{ marginLeft: 10, background: '#EBF3FE', color: '#1A73E8', fontSize: '0.8rem', padding: '3px 12px', borderRadius: 999, fontWeight: 600 }}>
                                    {reviews.length} avis
                                </span>
                            </h1>

                            <div style={{ background: 'white', borderRadius: 20, overflow: 'hidden', boxShadow: '0 4px 24px rgba(26,115,232,0.08)' }}>
                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead style={{ background: '#F8FAFF' }}>
                                            <tr>{['Client','Événement','Note','Commentaire','Date','Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
                                        </thead>
                                        <tbody>
                                            {reviews.map(r => (
                                                <tr key={r.id}>
                                                    <td style={S.td}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                            <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#EBF3FE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1A73E8', fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
                                                                {r.user?.nom?.charAt(0).toUpperCase()}
                                                            </div>
                                                            <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{r.user?.nom || '—'}</span>
                                                        </div>
                                                    </td>
                                                    <td style={{ ...S.td, maxWidth: 180 }}>
                                                        <span style={{ display: 'block', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', fontSize: '0.8rem', color: '#6b7280' }}>
                                                            {r.event?.title || '—'}
                                                        </span>
                                                    </td>
                                                    <td style={S.td}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                            {[1,2,3,4,5].map(s => (
                                                                <Star key={s} size={13} style={{ color: s <= r.note ? '#FFC107' : '#e5e7eb', fill: s <= r.note ? '#FFC107' : '#e5e7eb' }} />
                                                            ))}
                                                            <span style={{ marginLeft: 4, fontWeight: 700, fontSize: '0.8rem', color: '#374151' }}>{r.note}/5</span>
                                                        </div>
                                                    </td>
                                                    <td style={{ ...S.td, maxWidth: 250 }}>
                                                        {r.commentaire ? (
                                                            <span style={{ fontSize: '0.8rem', color: '#374151', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                                "{r.commentaire}"
                                                            </span>
                                                        ) : (
                                                            <span style={{ color: '#9ca3af', fontSize: '0.78rem', fontStyle: 'italic' }}>Pas de commentaire</span>
                                                        )}
                                                    </td>
                                                    <td style={{ ...S.td, color: '#6b7280', fontSize: '0.8rem' }}>
                                                        {new Date(r.created_at).toLocaleDateString('fr-FR')}
                                                    </td>
                                                    <td style={S.td}>
                                                        <button
                                                            onClick={() => confirmDelete('review', r.id, `Avis de ${r.user?.nom}`)}
                                                            style={{ padding: '6px 10px', borderRadius: 8, border: 'none', background: '#FEE2E2', color: '#DC2626', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontWeight: 600, fontSize: '0.78rem' }}
                                                        >
                                                            <Trash2 size={13} /> Supprimer
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {reviews.length === 0 && (
                                                <tr>
                                                    <td colSpan={6} style={{ ...S.td, textAlign: 'center', color: '#9ca3af', padding: '3rem' }}>
                                                        <MessageSquare size={32} style={{ margin: '0 auto 8px', color: '#e5e7eb', display: 'block' }} />
                                                        Aucun avis pour le moment
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </main>

            {/* ══ MODAL EVENT ══════════════════════════════════════════════════ */}
            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div style={{ background: 'white', borderRadius: 24, width: '100%', maxWidth: 620, maxHeight: '90vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 1.5rem 0' }}>
                            <h2 style={{ fontWeight: 800, fontSize: '1.2rem', color: '#1A1A2E' }}>{editingEvent ? 'Modifier l\'événement' : 'Nouvel événement'}</h2>
                            <button onClick={() => setShowModal(false)} style={{ background: '#f3f4f6', border: 'none', cursor: 'pointer', borderRadius: 8, padding: 6, color: '#6b7280' }}><X size={18} /></button>
                        </div>

                        <form onSubmit={handleSubmitEvent} style={{ padding: '1.25rem 1.5rem 1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            {error && <div style={{ gridColumn: '1/-1', background: '#FEE2E2', borderRadius: 10, padding: '10px 14px', color: '#DC2626', fontSize: '0.875rem' }}>{error}</div>}

                            {/* AI description */}
                            <div style={{ gridColumn: '1/-1' }}>
                                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.8rem', color: '#374151', marginBottom: 6 }}>&#10024; Générer description avec IA</label>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <input value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="Mots-clés : festival, musique, Casablanca..."
                                        style={{ flex: 1, padding: '9px 12px', border: '2px solid #e8f0fe', borderRadius: 10, fontSize: '0.875rem', outline: 'none' }} />
                                    <button type="button" onClick={handleAiGenerate} disabled={aiLoading || !keywords.trim()}
                                        style={{ padding: '9px 16px', background: 'linear-gradient(135deg,#7C3AED,#1A73E8)', color: 'white', border: 'none', borderRadius: 10, fontWeight: 600, cursor: aiLoading ? 'wait' : 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', opacity: (!keywords.trim() || aiLoading) ? 0.6 : 1 }}>
                                        <Sparkles size={14} />{aiLoading ? '...' : 'Générer'}
                                    </button>
                                </div>
                            </div>

                            {[
                                { label: 'Titre *', name: 'title', span: 2 },
                                { label: 'Prix (DH) *', name: 'prix', type: 'number' },
                                { label: 'Capacité *', name: 'capacite', type: 'number' },
                                { label: 'Date & Heure *', name: 'date', type: 'datetime-local', span: 2 },
                                { label: 'Lieu *', name: 'lieu', span: 2 },
                            ].map(f => (
                                <div key={f.name} style={{ gridColumn: f.span === 2 ? '1/-1' : 'auto' }}>
                                    <label style={{ display: 'block', fontWeight: 600, fontSize: '0.8rem', color: '#374151', marginBottom: 5 }}>{f.label}</label>
                                    <input type={f.type || 'text'} required value={formData[f.name]} onChange={e => setFormData(d => ({ ...d, [f.name]: e.target.value }))}
                                        style={{ width: '100%', padding: '9px 12px', border: '2px solid #e8f0fe', borderRadius: 10, fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }}
                                        onFocus={e => e.target.style.borderColor = '#1A73E8'} onBlur={e => e.target.style.borderColor = '#e8f0fe'} />
                                </div>
                            ))}

                            <div>
                                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.8rem', color: '#374151', marginBottom: 5 }}>Catégorie *</label>
                                <select value={formData.categorie} onChange={e => setFormData(d => ({ ...d, categorie: e.target.value }))}
                                    style={{ width: '100%', padding: '9px 12px', border: '2px solid #e8f0fe', borderRadius: 10, fontSize: '0.875rem', outline: 'none', background: 'white' }}>
                                    {['Concert','Sport','Théâtre','Conférence','Musique','Tech','Workshop','Festivals'].map(c => <option key={c}>{c}</option>)}
                                </select>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.8rem', color: '#374151', marginBottom: 5 }}>Statut</label>
                                <select value={formData.status} onChange={e => setFormData(d => ({ ...d, status: e.target.value }))}
                                    style={{ width: '100%', padding: '9px 12px', border: '2px solid #e8f0fe', borderRadius: 10, fontSize: '0.875rem', outline: 'none', background: 'white' }}>
                                    <option value="ouvert">Ouvert</option>
                                    <option value="fermer">Fermé</option>
                                </select>
                            </div>

                            <div style={{ gridColumn: '1/-1' }}>
                                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.8rem', color: '#374151', marginBottom: 5 }}>Image</label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', border: '2px dashed #e8f0fe', borderRadius: 10, cursor: 'pointer' }}>
                                    <Upload size={16} style={{ color: '#9ca3af' }} />
                                    <span style={{ color: '#9ca3af', fontSize: '0.875rem' }}>{formData.image ? formData.image.name : editingEvent?.image ? 'Changer l\'image' : 'Choisir une image'}</span>
                                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => setFormData(d => ({ ...d, image: e.target.files[0] || null }))} />
                                </label>
                            </div>

                            <div style={{ gridColumn: '1/-1' }}>
                                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.8rem', color: '#374151', marginBottom: 5 }}>Description</label>
                                <textarea rows={4} value={formData.description} onChange={e => setFormData(d => ({ ...d, description: e.target.value }))}
                                    placeholder="Description de l'événement..."
                                    style={{ width: '100%', padding: '9px 12px', border: '2px solid #e8f0fe', borderRadius: 10, fontSize: '0.875rem', outline: 'none', resize: 'none', boxSizing: 'border-box' }}
                                    onFocus={e => e.target.style.borderColor = '#1A73E8'} onBlur={e => e.target.style.borderColor = '#e8f0fe'} />
                            </div>

                            <div style={{ gridColumn: '1/-1', display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 4 }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 20px', border: '2px solid #e8f0fe', borderRadius: 12, background: 'white', cursor: 'pointer', fontWeight: 600, color: '#374151' }}>Annuler</button>
                                <button type="submit" disabled={submitting} className="btn-primary" style={{ borderRadius: 12, opacity: submitting ? 0.7 : 1 }}>
                                    {submitting ? 'Sauvegarde...' : (editingEvent ? 'Mettre à jour' : 'Créer')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ══ CONFIRM DELETE MODAL ════════════════════════════════════════ */}
            {confirmDel && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div style={{ background: 'white', borderRadius: 20, padding: '2rem', maxWidth: 400, width: '100%', textAlign: 'center' }}>
                        <div style={{ width: 56, height: 56, background: '#FEE2E2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                            <AlertTriangle size={26} style={{ color: '#DC2626' }} />
                        </div>
                        <h3 style={{ fontWeight: 800, fontSize: '1.1rem', color: '#1A1A2E', marginBottom: 8 }}>Confirmer la suppression</h3>
                        <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                            Voulez-vous vraiment supprimer <strong>"{confirmDel.label}"</strong> ?
                            <br /><span style={{ color: '#DC2626', fontSize: '0.8rem' }}>Cette action est irréversible.</span>
                        </p>
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                            <button onClick={() => setConfirmDel(null)} style={{ padding: '10px 24px', border: '2px solid #e8f0fe', borderRadius: 12, background: 'white', cursor: 'pointer', fontWeight: 600 }}>Annuler</button>
                            <button onClick={doDelete} style={{ padding: '10px 24px', border: 'none', borderRadius: 12, background: '#DC2626', color: 'white', cursor: 'pointer', fontWeight: 700 }}>Supprimer</button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
    );
}
