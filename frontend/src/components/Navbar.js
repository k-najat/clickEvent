import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LogOut, LayoutDashboard, Ticket, ChevronDown, Music, Dumbbell, Cpu, PartyPopper,
    Mic2, Palette, Search, Menu, X
} from 'lucide-react';

const CATEGORIES = [
    { label: 'Musique',    value: 'Musique',    icon: <Music    size={15} /> },
    { label: 'Sport',      value: 'Sport',      icon: <Dumbbell size={15} /> },
    { label: 'Tech',       value: 'Tech',       icon: <Cpu      size={15} /> },
    { label: 'Festivals',  value: 'Festivals',  icon: <PartyPopper size={15} /> },
    { label: 'Conférence', value: 'Conférence', icon: <Mic2     size={15} /> },
    { label: 'Workshop',   value: 'Workshop',   icon: <Palette  size={15} /> },
    { label: 'Concert',    value: 'Concert',    icon: <Music    size={15} /> },
];

export default function Navbar() {
    const { user, logout } = useAuth();
    const location = useLocation();

    const [catDropOpen, setCatDropOpen] = useState(false);
    const [userDropOpen, setUserDropOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const catDropRef = useRef(null);
    const userDropRef = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (catDropRef.current && !catDropRef.current.contains(e.target)) {
                setCatDropOpen(false);
            }
            if (userDropRef.current && !userDropRef.current.contains(e.target)) {
                setUserDropOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    useEffect(() => {
        setCatDropOpen(false);
        setUserDropOpen(false);
        setMobileMenuOpen(false);
    }, [location.pathname]);

    const handleLogout = async () => {
        await logout();
    };

    const active = (p) => location.pathname === p
        ? 'text-primary font-semibold'
        : 'text-gray-600 hover:text-primary font-medium';

    return (
        <nav style={{ 
            background: 'white', 
            borderBottom: '1px solid #e8f0fe', 
            position: 'sticky', 
            top: 0, 
            zIndex: 50, 
            boxShadow: '0 2px 12px rgba(26,115,232,0.06)'
        }}>
            <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 1.5rem' }}>
                <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between', 
                    height: 64 
                }}>

                    {/* Logo */}
                    <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}>
                        <div style={{ 
                            width: 32, 
                            height: 32, 
                            background: '#1A73E8', 
                            borderRadius: 8, 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center' 
                        }}>
                            <span style={{ 
                                color: 'white', 
                                fontWeight: 900, 
                                fontSize: 16 
                            }}>C</span>
                        </div>
                        <span style={{ 
                            fontWeight: 800, 
                            fontSize: '1.25rem', 
                            color: '#1A73E8', 
                            letterSpacing: -0.5 
                        }}>
                            Click<span style={{ color: '#1A1A2E' }}>Event</span>
                        </span>
                    </Link>

                    {/* Desktop Links */}
                    <div className="hidden md:flex" style={{ alignItems: 'center', gap: '2rem' }}>
                        <Link to="/explore" className={active('/explore')} style={{ textDecoration: 'none' }}>
                            Catalogue
                        </Link>

                        {/* Categories Dropdown */}
                        <div style={{ position: 'relative' }} ref={catDropRef}>
                            <button
                                onClick={() => setCatDropOpen(prev => !prev)}
                                style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: 4, 
                                    background: 'none', 
                                    border: 'none', 
                                    cursor: 'pointer', 
                                    fontWeight: 500, 
                                    color: catDropOpen ? '#1A73E8' : '#4b5563', 
                                    fontSize: '0.95rem' 
                                }}
                            >
                                Catégories
                                <ChevronDown 
                                    size={16} 
                                    style={{ transition: '0.2s', transform: catDropOpen ? 'rotate(180deg)' : 'none' }} 
                                />
                            </button>

                            {catDropOpen && (
                                <div style={{ 
                                    position: 'absolute', 
                                    top: '110%', 
                                    left: 0, 
                                    width: 220, 
                                    background: 'white', 
                                    borderRadius: 16, 
                                    boxShadow: '0 8px 32px rgba(26,115,232,0.15)', 
                                    border: '1px solid #e8f0fe', 
                                    padding: '0.5rem 0', 
                                    zIndex: 99 
                                }}>
                                    <div style={{ 
                                        padding: '4px 16px 8px', 
                                        fontSize: 10, 
                                        fontWeight: 700, 
                                        color: '#9ca3af', 
                                        textTransform: 'uppercase', 
                                        letterSpacing: 1 
                                    }}>
                                        Filtrer par catégorie
                                    </div>
                                    {CATEGORIES.map(cat => (
                                        <Link
                                            key={cat.value}
                                            to={`/explore?category=${cat.value}`}
                                            onClick={() => setCatDropOpen(false)}
                                            style={{ 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                gap: 10, 
                                                padding: '8px 16px', 
                                                textDecoration: 'none', 
                                                color: '#374151', 
                                                fontSize: '0.875rem', 
                                                transition: 'background 0.15s' 
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.background = '#EBF3FE'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'none'}
                                        >
                                            <span style={{ color: '#1A73E8' }}>{cat.icon}</span>
                                            {cat.label}
                                        </Link>
                                    ))}
                                    <div style={{ 
                                        borderTop: '1px solid #e8f0fe', 
                                        margin: '6px 0', 
                                        padding: '6px 16px 2px' 
                                    }}>
                                        <Link 
                                            to="/explore" 
                                            onClick={() => setCatDropOpen(false)}
                                            style={{ 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                gap: 6, 
                                                textDecoration: 'none', 
                                                color: '#1A73E8', 
                                                fontWeight: 600, 
                                                fontSize: '0.875rem' 
                                            }}
                                        >
                                            <Search size={13} /> Tous les événements
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>

                        {user && user.role === 'admin' && (
                            <Link to="/dashboard" className={active('/dashboard')} style={{ 
                                textDecoration: 'none', 
                                fontWeight: 600,
                                color: location.pathname === '/dashboard' ? '#1A73E8' : '#374151'
                            }}>
                                Dashboard
                            </Link>
                        )}
                    </div>

                    {/* Desktop Auth Area */}
                    <div className="hidden md:flex" style={{ alignItems: 'center' }}>
                        {user ? (
                            <div style={{ position: 'relative' }} ref={userDropRef}>
                                <button
                                    onClick={() => setUserDropOpen(prev => !prev)}
                                    style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: 8, 
                                        background: 'none', 
                                        border: 'none', 
                                        cursor: 'pointer' 
                                    }}
                                >
                                    <div style={{ 
                                        width: 34, 
                                        height: 34, 
                                        borderRadius: '50%', 
                                        background: '#EBF3FE', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center', 
                                        color: '#1A73E8', 
                                        fontWeight: 700, 
                                        fontSize: 14 
                                    }}>
                                        {user.nom?.charAt(0).toUpperCase()}
                                    </div>
                                    <span style={{ 
                                        fontWeight: 500, 
                                        fontSize: '0.875rem', 
                                        color: '#374151' 
                                    }}>{user.nom}</span>
                                    <ChevronDown 
                                        size={16} 
                                        style={{ 
                                            color: '#9ca3af', 
                                            transition: '0.2s', 
                                            transform: userDropOpen ? 'rotate(180deg)' : 'none' 
                                        }} 
                                    />
                                </button>

                                {userDropOpen && (
                                    <div style={{ 
                                        position: 'absolute', 
                                        top: 'calc(100% + 8px)', 
                                        right: 0, 
                                        width: 240, 
                                        background: 'white', 
                                        borderRadius: 16, 
                                        boxShadow: '0 8px 32px rgba(26,115,232,0.15)', 
                                        border: '1px solid #e8f0fe', 
                                        padding: '0.5rem 0', 
                                        zIndex: 100 
                                    }}>
                                        <Link 
                                            to="/profile" 
                                            onClick={() => setUserDropOpen(false)}
                                            style={{ 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                gap: 10, 
                                                padding: '10px 16px', 
                                                textDecoration: 'none', 
                                                color: '#374151', 
                                                fontSize: '0.875rem', 
                                                transition: 'background 0.15s' 
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.background = '#EBF3FE'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'none'}
                                        >
                                            <Ticket size={16} /> Mes Billets
                                        </Link>
                                        {user.role === 'admin' && (
                                            <Link 
                                                to="/dashboard" 
                                                onClick={() => setUserDropOpen(false)}
                                                style={{ 
                                                    display: 'flex', 
                                                    alignItems: 'center', 
                                                    gap: 10, 
                                                    padding: '10px 16px', 
                                                    textDecoration: 'none', 
                                                    color: '#374151', 
                                                    fontSize: '0.875rem', 
                                                    transition: 'background 0.15s' 
                                                }}
                                                onMouseEnter={e => e.currentTarget.style.background = '#EBF3FE'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'none'}
                                            >
                                                <LayoutDashboard size={16} /> Tableau de bord
                                            </Link>
                                        )}
                                        <div style={{ 
                                            borderTop: '1px solid #e8f0fe', 
                                            margin: '6px 0' 
                                        }} />
                                        <button 
                                            onClick={handleLogout}
                                            style={{ 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                gap: 10, 
                                                padding: '10px 16px', 
                                                width: '100%', 
                                                textAlign: 'left', 
                                                background: 'none', 
                                                border: 'none', 
                                                cursor: 'pointer', 
                                                color: '#EF4444', 
                                                fontSize: '0.875rem', 
                                                transition: 'background 0.15s' 
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.background = '#FEE2E2'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'none'}
                                        >
                                            <LogOut size={16} /> Déconnexion
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <Link to="/login" style={{
                                    padding: '8px 20px',
                                    borderRadius: 999,
                                    border: '2px solid #1A73E8',
                                    color: '#1A73E8',
                                    fontWeight: 600,
                                    fontSize: '0.875rem',
                                    textDecoration: 'none',
                                    transition: 'background 0.2s, color 0.2s'
                                }} onMouseEnter={e => { 
                                    e.currentTarget.style.background = '#1A73E8'; 
                                    e.currentTarget.style.color = 'white'; 
                                }}
                                  onMouseLeave={e => { 
                                    e.currentTarget.style.background = 'transparent'; 
                                    e.currentTarget.style.color = '#1A73E8'; 
                                  }}>
                                    Connexion
                                </Link>

                                <Link to="/register" style={{
                                    padding: '10px 24px',
                                    borderRadius: 999,
                                    background: '#1A73E8',
                                    color: 'white',
                                    fontWeight: 700,
                                    fontSize: '0.875rem',
                                    textDecoration: 'none',
                                    boxShadow: '0 4px 14px rgba(26,115,232,0.3)'
                                }}>
                                    Inscription
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Hamburger */}
                    <button
                        className="md:hidden"
                        onClick={() => setMobileMenuOpen(prev => !prev)}
                        style={{ 
                            background: 'none', 
                            border: 'none', 
                            cursor: 'pointer', 
                            padding: 6, 
                            color: '#374151' 
                        }}
                    >
                        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div style={{ 
                    background: 'white', 
                    borderTop: '1px solid #e8f0fe', 
                    padding: '1rem 1.5rem' 
                }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <Link 
                            to="/" 
                            onClick={() => setMobileMenuOpen(false)}
                            style={{ 
                                padding: '10px 12px', 
                                borderRadius: 12, 
                                textDecoration: 'none', 
                                color: '#374151', 
                                fontWeight: 500 
                            }}
                        >
                            Accueil
                        </Link>
                        <Link 
                            to="/explore" 
                            onClick={() => setMobileMenuOpen(false)}
                            style={{ 
                                padding: '10px 12px', 
                                borderRadius: 12, 
                                textDecoration: 'none', 
                                color: '#374151', 
                                fontWeight: 500 
                            }}
                        >
                            Catalogue
                        </Link>

                        <div style={{ 
                            padding: '8px 12px 4px', 
                            fontSize: 10, 
                            fontWeight: 700, 
                            color: '#9ca3af', 
                            textTransform: 'uppercase', 
                            letterSpacing: 1 
                        }}>
                            Catégories
                        </div>
                        {CATEGORIES.map(cat => (
                            <Link 
                                key={cat.value} 
                                to={`/explore?category=${cat.value}`}
                                onClick={() => setMobileMenuOpen(false)}
                                style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: 10, 
                                    padding: '8px 12px', 
                                    borderRadius: 10, 
                                    textDecoration: 'none', 
                                    color: '#374151', 
                                    fontSize: '0.875rem' 
                                }}
                            >
                                <span style={{ color: '#1A73E8' }}>{cat.icon}</span>{cat.label}
                            </Link>
                        ))}

                        <div style={{ 
                            borderTop: '1px solid #e8f0fe', 
                            marginTop: 8, 
                            paddingTop: 12, 
                            display: 'flex', 
                            flexDirection: 'column', 
                            gap: 4 
                        }}>
                            {user ? (
                                <>
                                    <span style={{ 
                                        padding: '8px 12px', 
                                        fontWeight: 600, 
                                        color: '#1A1A2E' 
                                    }}>
                                        Bonjour, {user.nom}
                                    </span>
                                    {user.role === 'admin' && (
                                        <Link 
                                            to="/dashboard" 
                                            onClick={() => setMobileMenuOpen(false)}
                                            style={{ 
                                                padding: '10px 12px', 
                                                borderRadius: 12, 
                                                textDecoration: 'none', 
                                                color: '#1A73E8', 
                                                fontWeight: 600 
                                            }}
                                        >
                                            Dashboard
                                        </Link>
                                    )}
                                    <Link 
                                        to="/profile" 
                                        onClick={() => setMobileMenuOpen(false)}
                                        style={{ 
                                            padding: '10px 12px', 
                                            borderRadius: 12, 
                                            textDecoration: 'none', 
                                            color: '#374151', 
                                            fontWeight: 500 
                                        }}
                                    >
                                        Mes Billets
                                    </Link>
                                    <button 
                                        onClick={handleLogout}
                                        style={{ 
                                            padding: '10px 12px', 
                                            borderRadius: 12, 
                                            background: '#FEE2E2', 
                                            border: 'none', 
                                            cursor: 'pointer', 
                                            color: '#EF4444', 
                                            fontWeight: 600, 
                                            textAlign: 'left' 
                                        }}
                                    >
                                        Déconnexion
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link 
                                        to="/login" 
                                        onClick={() => setMobileMenuOpen(false)}
                                        style={{ 
                                            padding: '10px 12px', 
                                            borderRadius: 12, 
                                            textDecoration: 'none', 
                                            color: '#374151', 
                                            fontWeight: 500 
                                        }}
                                    >
                                        Connexion
                                    </Link>
                                    <Link 
                                        to="/register" 
                                        onClick={() => setMobileMenuOpen(false)}
                                        style={{ 
                                            marginTop: 8,
                                            padding: '10px 16px', 
                                            borderRadius: 999, 
                                            background: '#1A73E8',
                                            color: 'white',
                                            fontWeight: 700,
                                            textAlign: 'center',
                                            textDecoration: 'none'
                                        }}
                                    >
                                        Inscription
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
}
