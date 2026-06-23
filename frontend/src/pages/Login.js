import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react';

export default function Login() {
    const [email,    setEmail]    = useState('');
    const [password, setPassword] = useState('');
    const [show,     setShow]     = useState(false);
    const [error,    setError]    = useState('');
    const [loading,  setLoading]  = useState(false);
    const { login } = useAuth();
    const navigate  = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/');
        } catch (err) {
            const errors = err.response?.data?.errors;
            if (errors) {
                setError(Object.values(errors)[0][0]);
            } else {
                setError(err.response?.data?.message || 'Impossible de contacter le serveur.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#F8FAFF', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
            {/* Background circles */}
            <div style={{ position: 'fixed', top: -100, right: -100, width: 400, height: 400, background: 'rgba(26,115,232,0.06)', borderRadius: '50%', pointerEvents: 'none' }} />
            <div style={{ position: 'fixed', bottom: -80, left: -80, width: 300, height: 300, background: 'rgba(26,115,232,0.04)', borderRadius: '50%', pointerEvents: 'none' }} />

            <div style={{ width: '100%', maxWidth: 420, position: 'relative' }}>
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <Link to="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 40, height: 40, background: '#1A73E8', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ color: 'white', fontWeight: 900, fontSize: 20 }}>C</span>
                        </div>
                        <span style={{ fontWeight: 800, fontSize: '1.4rem', color: '#1A73E8' }}>Click<span style={{ color: '#1A1A2E' }}>Event</span></span>
                    </Link>
                </div>

                {/* Card */}
                <div style={{ background: 'white', borderRadius: 24, boxShadow: '0 8px 40px rgba(26,115,232,0.10)', padding: '2.5rem 2rem', border: '1px solid #e8f0fe' }}>
                    <h1 style={{ fontWeight: 800, fontSize: '1.5rem', color: '#1A1A2E', marginBottom: 4 }}>Bon retour</h1>
                    <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginBottom: '1.75rem' }}>
                        Pas encore de compte ?{' '}
                        <Link to="/register" style={{ color: '#1A73E8', fontWeight: 600, textDecoration: 'none' }}>S'inscrire</Link>
                    </p>

                    {error && (
                        <div style={{ background: '#FEE2E2', border: '1px solid #FECACA', borderRadius: 12, padding: '12px 16px', color: '#DC2626', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {/* Email */}
                        <div>
                            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#374151', marginBottom: 6 }}>Adresse Email</label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                <input
                                    type="email" required value={email} onChange={e => setEmail(e.target.value)}
                                    placeholder="nom@exemple.com"
                                    style={{ width: '100%', padding: '11px 14px 11px 40px', border: '2px solid #e8f0fe', borderRadius: 12, fontSize: '0.9rem', outline: 'none', transition: '0.2s', boxSizing: 'border-box' }}
                                    onFocus={e => e.target.style.borderColor = '#1A73E8'}
                                    onBlur={e => e.target.style.borderColor = '#e8f0fe'}
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                <label style={{ fontWeight: 600, fontSize: '0.875rem', color: '#374151' }}>Mot de passe</label>
                            </div>
                            <div style={{ position: 'relative' }}>
                                <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                <input
                                    type={show ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    style={{ width: '100%', padding: '11px 42px 11px 40px', border: '2px solid #e8f0fe', borderRadius: 12, fontSize: '0.9rem', outline: 'none', transition: '0.2s', boxSizing: 'border-box' }}
                                    onFocus={e => e.target.style.borderColor = '#1A73E8'}
                                    onBlur={e => e.target.style.borderColor = '#e8f0fe'}
                                />
                                <button type="button" onClick={() => setShow(s => !s)}
                                    style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" disabled={loading}
                            style={{ marginTop: 8, width: '100%', padding: '12px', background: loading ? '#93c5fd' : '#1A73E8', color: 'white', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: '0.95rem', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: '0.2s', boxShadow: '0 4px 20px rgba(26,115,232,0.30)' }}>
                            {loading ? <div style={{ width: 18, height: 18, border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> : <LogIn size={17} />}
                            {loading ? 'Connexion...' : 'Se connecter'}
                        </button>
                    </form>
                </div>
            </div>

            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
