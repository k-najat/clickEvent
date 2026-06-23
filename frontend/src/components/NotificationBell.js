import React, { useState, useEffect, useRef } from 'react';
import { Bell, X, Check, CheckCheck, Calendar, Star, Gift, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const ICONS = {
    recommendation: <Star  size={14} style={{ color: '#7C3AED' }} />,
    new_event:      <Zap   size={14} style={{ color: '#1A73E8' }} />,
    loyalty:        <Gift  size={14} style={{ color: '#D97706' }} />,
    default:        <Bell  size={14} style={{ color: '#6b7280' }} />,
};

const COLORS = {
    recommendation: '#EDE9FE',
    new_event:      '#EBF3FE',
    loyalty:        '#FEF3C7',
    default:        '#f3f4f6',
};

export default function NotificationBell() {
    const [open,    setOpen]    = useState(false);
    const [notifs,  setNotifs]  = useState([]);
    const [unread,  setUnread]  = useState(0);
    const [loading, setLoading] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        fetchNotifs();
        // Poll every 30s
        const interval = setInterval(fetchNotifs, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const fetchNotifs = async () => {
        try {
            const res = await api.get('/notifications');
            setNotifs(res.data.notifications);
            setUnread(res.data.unread);
        } catch { /* silent */ }
    };

    const markAllRead = async () => {
        await api.post('/notifications/read-all');
        setNotifs(n => n.map(x => ({ ...x, read: true })));
        setUnread(0);
    };

    const markOne = async (id) => {
        await api.post(`/notifications/${id}/read`);
        setNotifs(n => n.map(x => x.id === id ? { ...x, read: true } : x));
        setUnread(u => Math.max(0, u - 1));
    };

    const timeAgo = (date) => {
        const diff = Math.floor((Date.now() - new Date(date)) / 1000);
        if (diff < 60)   return 'À l\'instant';
        if (diff < 3600) return `${Math.floor(diff/60)} min`;
        if (diff < 86400)return `${Math.floor(diff/3600)}h`;
        return `${Math.floor(diff/86400)}j`;
    };

    return (
        <div ref={ref} style={{ position: 'relative' }}>
            {/* Bell button */}
            <button onClick={() => setOpen(o => !o)}
                style={{ position: 'relative', background: open ? '#EBF3FE' : 'none', border: 'none', cursor: 'pointer', borderRadius: 10, padding: '7px 8px', color: open ? '#1A73E8' : '#6b7280', transition: '0.2s' }}
                onMouseEnter={e => { if (!open) { e.currentTarget.style.background = '#f3f4f6'; } }}
                onMouseLeave={e => { if (!open) { e.currentTarget.style.background = 'none'; } }}>
                <Bell size={20} />
                {unread > 0 && (
                    <span style={{ position: 'absolute', top: 4, right: 4, width: 17, height: 17, background: '#DC2626', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: 800, color: 'white', border: '2px solid white' }}>
                        {unread > 9 ? '9+' : unread}
                    </span>
                )}
            </button>

            {/* Dropdown */}
            {open && (
                <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 360, background: 'white', borderRadius: 20, boxShadow: '0 8px 40px rgba(0,0,0,0.15)', border: '1px solid #e8f0fe', zIndex: 200, overflow: 'hidden' }}>
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderBottom: '1px solid #f3f4f6' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Bell size={16} style={{ color: '#1A73E8' }} />
                            <span style={{ fontWeight: 800, fontSize: '0.95rem', color: '#1A1A2E' }}>Notifications</span>
                            {unread > 0 && <span style={{ background: '#1A73E8', color: 'white', fontSize: '0.65rem', padding: '1px 7px', borderRadius: 999, fontWeight: 700 }}>{unread}</span>}
                        </div>
                        {unread > 0 && (
                            <button onClick={markAllRead}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1A73E8', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                                <CheckCheck size={13} /> Tout lire
                            </button>
                        )}
                    </div>

                    {/* List */}
                    <div style={{ maxHeight: 380, overflowY: 'auto' }}>
                        {notifs.length === 0 ? (
                            <div style={{ padding: '2.5rem', textAlign: 'center', color: '#9ca3af' }}>
                                <Bell size={28} style={{ margin: '0 auto 8px', display: 'block', color: '#e5e7eb' }} />
                                <p style={{ fontSize: '0.875rem' }}>Aucune notification</p>
                            </div>
                        ) : notifs.map(n => (
                            <div key={n.id}
                                onClick={() => !n.read && markOne(n.id)}
                                style={{ display: 'flex', gap: 12, padding: '12px 16px', background: n.read ? 'white' : '#FAFBFF', borderBottom: '1px solid #f9fafb', cursor: n.read ? 'default' : 'pointer', transition: '0.15s' }}
                                onMouseEnter={e => e.currentTarget.style.background = '#f8faff'}
                                onMouseLeave={e => e.currentTarget.style.background = n.read ? 'white' : '#FAFBFF'}>
                                {/* Icon */}
                                <div style={{ width: 34, height: 34, borderRadius: 10, background: COLORS[n.type] || COLORS.default, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    {ICONS[n.type] || ICONS.default}
                                </div>
                                {/* Content */}
                                <div style={{ flex: 1, overflow: 'hidden' }}>
                                    <div style={{ fontWeight: n.read ? 500 : 700, fontSize: '0.82rem', color: '#1A1A2E', marginBottom: 2 }}>{n.title}</div>
                                    <div style={{ fontSize: '0.75rem', color: '#6b7280', lineHeight: 1.4 }}>{n.message}</div>
                                    {n.data?.event_id && (
                                        <Link to={`/events/${n.data.event_id}`} onClick={() => setOpen(false)}
                                            style={{ fontSize: '0.72rem', color: '#1A73E8', fontWeight: 600, textDecoration: 'none', display: 'inline-block', marginTop: 4 }}>
                                            Voir l'événement →
                                        </Link>
                                    )}
                                    {n.data?.action === 'view_recommendations' && (
                                        <Link to="/" onClick={() => setOpen(false)}
                                            style={{ fontSize: '0.72rem', color: '#7C3AED', fontWeight: 600, textDecoration: 'none', display: 'inline-block', marginTop: 4 }}>
                                            Voir mes recommandations →
                                        </Link>
                                    )}
                                </div>
                                {/* Time + unread dot */}
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
                                    <span style={{ fontSize: '0.68rem', color: '#9ca3af' }}>{timeAgo(n.created_at)}</span>
                                    {!n.read && <span style={{ width: 7, height: 7, background: '#1A73E8', borderRadius: '50%' }} />}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
