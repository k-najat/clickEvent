import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, UserPlus } from 'lucide-react';

export default function Register() {
    const [form,    setForm]    = useState({ nom: '', email: '', password: '', password_confirmation: '' });
    const [show,    setShow]    = useState(false);
    const [error,   setError]   = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password !== form.password_confirmation) { setError('Les mots de passe ne correspondent pas.'); return; }
        setError(''); setLoading(true);
        try {
            await register(form);
            navigate('/');
        } catch (err) {
            const errors = err.response?.data?.errors;
            setError(errors ? Object.values(errors)[0][0] : err.response?.data?.message || 'Erreur serveur.');
        } finally { setLoading(false); }
    };

    const Field = ({ icon: Icon, label, name, type = 'text', placeholder, extra }) => (
        <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#374151', marginBottom: 6 }}>{label}</label>
            <div style={{ position: 'relative' }}>
                <Icon size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input
                    type={type} required value={form[name]} placeholder={placeholder}
                    onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}
                    style={{ width: '100%', padding: '11px 14px 11px 40px', border: '2px solid #e8f0fe', borderRadius: 12, fontSize: '0.9rem', outline: 'none', transition: '0.2s', boxSizing: 'border-box', paddingRight: extra ? 42 : 14 }}
                    onFocus={e => e.target.style.borderColor = '#1A73E8'}
                    onBlur={e => e.target.style.borderColor = '#e8f0fe'}
                />
                {extra}
            </div>
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', background: '#F8FAFF', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
            <div style={{ position: 'fixed', top: -100, right: -100, width: 400, height: 400, background: 'rgba(26,115,232,0.06)', borderRadius: '50%', pointerEvents: 'none' }} />
            <div style={{ position: 'fixed', bottom: -80, left: -80, width: 300, height: 300, background: 'rgba(26,115,232,0.04)', borderRadius: '50%', pointerEvents: 'none' }} />

            <div style={{ width: '100%', maxWidth: 440, position: 'relative' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <Link to="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 40, height: 40, background: '#1A73E8', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ color: 'white', fontWeight: 900, fontSize: 20 }}>C</span>
                        </div>
                        <span style={{ fontWeight: 800, fontSize: '1.4rem', color: '#1A73E8' }}>Click<span style={{ color: '#1A1A2E' }}>Event</span></span>
                    </Link>
                </div>

                <div style={{ background: 'white', borderRadius: 24, boxShadow: '0 8px 40px rgba(26,115,232,0.10)', padding: '2.5rem 2rem', border: '1px solid #e8f0fe' }}>
                    <h1 style={{ fontWeight: 800, fontSize: '1.5rem', color: '#1A1A2E', marginBottom: 4 }}>Créer un compte</h1>
                    <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginBottom: '1.75rem' }}>
                        Déjà inscrit ?{' '}
                        <Link to="/login" style={{ color: '#1A73E8', fontWeight: 600, textDecoration: 'none' }}>Se connecter</Link>
                    </p>

                    {error && (
                        <div style={{ background: '#FEE2E2', border: '1px solid #FECACA', borderRadius: 12, padding: '12px 16px', color: '#DC2626', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#374151', marginBottom: 6 }}>Nom Complet</label>
                            <div style={{ position: 'relative' }}>
                                <User size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                <input type="text" required value={form.nom} placeholder="Jean Dupont"
                                    onChange={e => setForm(f => ({ ...f, nom: e.target.value }))}
                                    style={{ width: '100%', padding: '11px 14px 11px 40px', border: '2px solid #e8f0fe', borderRadius: 12, fontSize: '0.9rem', outline: 'none', transition: '0.2s', boxSizing: 'border-box' }}
                                    onFocus={e => e.target.style.borderColor = '#1A73E8'}
                                    onBlur={e => e.target.style.borderColor = '#e8f0fe'} />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#374151', marginBottom: 6 }}>Email</label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                <input type="email" required value={form.email} placeholder="nom@exemple.com"
                                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                    style={{ width: '100%', padding: '11px 14px 11px 40px', border: '2px solid #e8f0fe', borderRadius: 12, fontSize: '0.9rem', outline: 'none', transition: '0.2s', boxSizing: 'border-box' }}
                                    onFocus={e => e.target.style.borderColor = '#1A73E8'}
                                    onBlur={e => e.target.style.borderColor = '#e8f0fe'} />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#374151', marginBottom: 6 }}>Mot de passe</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                <input type={show ? 'text' : 'password'} required value={form.password} placeholder="Min. 8 caractères"
                                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                                    style={{ width: '100%', padding: '11px 42px 11px 40px', border: '2px solid #e8f0fe', borderRadius: 12, fontSize: '0.9rem', outline: 'none', transition: '0.2s', boxSizing: 'border-box' }}
                                    onFocus={e => e.target.style.borderColor = '#1A73E8'}
                                    onBlur={e => e.target.style.borderColor = '#e8f0fe'} />
                                <button type="button" onClick={() => setShow(s => !s)}
                                    style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#374151', marginBottom: 6 }}>Confirmer le mot de passe</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                <input type={show ? 'text' : 'password'} required value={form.password_confirmation} placeholder="••••••••"
                                    onChange={e => setForm(f => ({ ...f, password_confirmation: e.target.value }))}
                                    style={{ width: '100%', padding: '11px 14px 11px 40px', border: '2px solid #e8f0fe', borderRadius: 12, fontSize: '0.9rem', outline: 'none', transition: '0.2s', boxSizing: 'border-box' }}
                                    onFocus={e => e.target.style.borderColor = '#1A73E8'}
                                    onBlur={e => e.target.style.borderColor = '#e8f0fe'} />
                            </div>
                        </div>

                        <button type="submit" disabled={loading}
                            style={{ marginTop: 8, width: '100%', padding: '12px', background: loading ? '#93c5fd' : '#1A73E8', color: 'white', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: '0.95rem', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 4px 20px rgba(26,115,232,0.30)' }}>
                            {loading ? <div style={{ width: 18, height: 18, border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> : <UserPlus size={17} />}
                            {loading ? 'Création...' : 'Créer mon compte'}
                        </button>
                    </form>
                </div>
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
