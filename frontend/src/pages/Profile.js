import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Download, Calendar, MapPin, Ticket, Award, X, AlertCircle } from 'lucide-react';
import RecommendationsSection from '../components/RecommendationsSection';

const Profile = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loyalty, setLoyalty] = useState(null);
    const [showConfirmModal, setShowConfirmModal] = useState(null);

    useEffect(() => {
        if (user) {
            fetchReservations();
            fetchLoyaltyStatus();
        }
    }, [user]);

    const fetchLoyaltyStatus = async () => {
        try {
            const res = await api.get('/loyalty/status');
            setLoyalty(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const downloadLoyaltyCard = async () => {
        if (!loyalty || !loyalty.loyalty_card) return;
        try {
            const res = await api.get('/loyalty/card/download', {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `carte-fidelite-${loyalty.loyalty_card.card_number}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error(err);
            alert('Erreur lors du téléchargement de la carte de fidélité.');
        }
    };

    const fetchReservations = async () => {
        try {
            const res = await api.get('/reservations');
            setReservations(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const downloadTicket = async (id, ref) => {
        try {
            const res = await api.get(`/reservations/${id}/ticket`, {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `ticket-${ref}.pdf`);
            document.body.appendChild(link);
            link.click();
        } catch (err) {
            alert('Erreur lors du téléchargement du billet.');
        }
    };

    const isEligibleForCancellation = (createdAt) => {
        const createdDate = new Date(createdAt);
        const now = new Date();
        const diffInHours = (now - createdDate) / (1000 * 60 * 60);
        return diffInHours <= 48;
    };

    const cancelReservation = async (id) => {
        try {
            const res = await api.delete(`/reservations/${id}/cancel`);
            alert('Réservation annulée avec succès !');
            setShowConfirmModal(null);
            setReservations(res.data.reservations);
            setLoyalty(res.data.loyaltyStatus);
        } catch (err) {
            alert(err.response?.data?.message || 'Erreur lors de l\'annulation de la réservation.');
        }
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="bg-gray-50 min-h-screen py-12">
            <div className="container mx-auto px-4">
                <div className="flex flex-col lg:flex-row gap-12">
                    {/* Sidebar: Profile Info & Loyalty Card */}
                    <aside className="lg:w-1/3">
                        <div className="space-y-6 sticky top-24">
                            {/* Profile Info Card */}
                            <div className="vibe-card p-8 text-center">
                                <div className="w-24 h-24 bg-vibe-primary/10 text-vibe-primary rounded-full flex items-center justify-center mx-auto mb-6 text-3xl font-extrabold border-4 border-white shadow-xl">
                                    {user.nom.charAt(0)}
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-1">{user.nom}</h2>
                                <p className="text-gray-500 mb-6">{user.email}</p>
                                <div className="inline-block px-4 py-1 bg-vibe-primary/5 text-vibe-primary text-xs font-bold uppercase tracking-wider rounded-full border border-vibe-primary/10">
                                    {user.role === 'admin' ? 'Administrateur' : 'Membre VibeCheck'}
                                </div>
                                
                                <div className="mt-12 pt-8 border-t border-gray-100 grid grid-cols-2 gap-4">
                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-gray-900">{reservations.filter(r => r.status === 'paid').length}</p>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Billets</p>
                                    </div>
                                    <div className="text-center border-l border-gray-100">
                                        <p className="text-2xl font-bold text-gray-900">
                                            {reservations.filter(r => r.event?.reviews?.some(rv => rv.user_id === user?.id)).length}
                                        </p>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Avis</p>
                                    </div>
                                </div>
                            </div>

                            {/* Ma Carte de Fidélité Card - Only show if has loyalty card */}
                            {loyalty && loyalty.has_loyalty_card && (
                                <div className="vibe-card p-6" id="loyalty-card">
                                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                        <Award className="text-vibe-primary" size={20} />
                                        Ma Carte de Fidélité
                                    </h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        {/* VIP Card Preview */}
                                        <div style={{
                                            background: 'linear-gradient(135deg, #0d1b2a 0%, #1b263b 100%)',
                                            borderRadius: 16,
                                            padding: '1.25rem',
                                            border: '2px solid #d4af37',
                                            color: 'white',
                                            boxShadow: '0 8px 24px rgba(13, 27, 42, 0.25)',
                                            position: 'relative',
                                            overflow: 'hidden'
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                                                <div>
                                                    <span style={{ background: 'linear-gradient(90deg, #d4af37, #f3e5ab)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontSize: '0.95rem', fontWeight: 900, letterSpacing: 0.5 }}>VIP PRIVILÈGE</span>
                                                </div>
                                                <span style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: 999, fontSize: '0.65rem', fontWeight: 800, color: '#f3e5ab' }}>
                                                    -70%
                                                </span>
                                            </div>
                                            
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                                                <div>
                                                    <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.55rem', textTransform: 'uppercase', margin: 0 }}>Titulaire</p>
                                                    <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>{user.nom}</span>
                                                    
                                                    <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.55rem', textTransform: 'uppercase', margin: '8px 0 0 0' }}>N° Carte</p>
                                                    <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.85rem', color: '#f3e5ab' }}>{loyalty.loyalty_card.card_number}</span>
                                                </div>
                                                
                                                <div style={{ background: 'white', padding: 4, borderRadius: 8 }}>
                                                    <img src={`https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=${encodeURIComponent(loyalty.loyalty_card.card_number)}`} alt="QR" style={{ width: 50, height: 50 }} />
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <button onClick={downloadLoyaltyCard}
                                            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-vibe-primary transition-all shadow-md">
                                            <Download size={15} />
                                            Télécharger la Carte (PDF)
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </aside>

                    {/* Main Content: My Tickets */}
                    <main className="lg:w-2/3">
                        <div className="flex justify-between items-center mb-8">
                            <h1 className="text-3xl font-extrabold text-gray-900">Mes <span className="text-vibe-primary">Billets</span></h1>
                        </div>

                        {reservations.length === 0 ? (
                            <div className="vibe-card p-16 text-center">
                                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Ticket size={32} className="text-gray-300" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Aucun billet trouvé</h3>
                                <p className="text-gray-500 mb-8">Vous n'avez pas encore réservé d'événements. Explorez les vibes pour commencer !</p>
                                <button onClick={() => navigate('/explore')} className="vibe-btn-primary">
                                    Explorer les Événements
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {reservations.map(res => {
                                    const isEligible = isEligibleForCancellation(res.created_at);
                                    const isCancelled = res.status === 'cancelled';
                                    
                                    return (
                                        <div key={res.id} className="vibe-card overflow-hidden group">
                                            <div className="flex flex-col md:flex-row">
                                                <div className="md:w-48 h-48 md:h-auto overflow-hidden relative">
                                                    <img 
                                                        src={res.event.image || 'https://via.placeholder.com/400x400'} 
                                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                                                        alt={res.event.title} 
                                                    />
                                                    <div className="absolute top-3 left-3">
                                                        <span className={`${isCancelled ? 'bg-red-500' : 'bg-green-500'} text-white text-[10px] font-bold uppercase px-2 py-1 rounded shadow-lg`}>
                                                            {isCancelled ? 'Annulé' : 'Confirmé'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex-grow p-6">
                                                    <div className="flex flex-col h-full">
                                                        <div className="flex justify-between items-start mb-4">
                                                            <div>
                                                                <h3 className="text-xl font-bold text-gray-900 group-hover:text-vibe-primary transition-colors">{res.event.title}</h3>
                                                                <div className="flex items-center gap-4 mt-2">
                                                                    <div className="flex items-center text-sm text-gray-500">
                                                                        <Calendar size={14} className="mr-1 text-vibe-primary" />
                                                                        {new Date(res.event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                                    </div>
                                                                    <div className="flex items-center text-sm text-gray-500">
                                                                        <MapPin size={14} className="mr-1 text-vibe-primary" />
                                                                        {res.event.lieu}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-1">Réf</p>
                                                                <p className="text-sm font-mono font-bold text-gray-700">{res.ticket_ref}</p>
                                                            </div>
                                                        </div>

                                                        <div className="mt-auto pt-6 border-t border-gray-50 flex justify-between items-center">
                                                            <div className="flex items-center gap-4">
                                                                <div>
                                                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Type</p>
                                                                    <p className="text-sm font-bold text-vibe-primary">{res.ticket_type || 'Standard'}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Places</p>
                                                                    <p className="text-sm font-bold text-gray-900">{res.places}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Total</p>
                                                                    <p className="text-sm font-bold text-gray-900">{res.total_prix} DH</p>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-3">
                                                                {!isCancelled && (
                                                                    <button 
                                                                        onClick={() => downloadTicket(res.id, res.ticket_ref)}
                                                                        className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-vibe-primary transition-all shadow-lg shadow-gray-200"
                                                                    >
                                                                        <Download size={16} />
                                                                        Télécharger
                                                                    </button>
                                                                )}
                                                                
                                                                {!isCancelled && (
                                                                    isEligible ? (
                                                                        <button 
                                                                            onClick={() => setShowConfirmModal(res)}
                                                                            className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-600 rounded-xl font-bold text-sm hover:bg-red-200 transition-all"
                                                                        >
                                                                            <X size={16} />
                                                                            Annuler
                                                                        </button>
                                                                    ) : (
                                                                        <div className="flex items-center gap-2 text-gray-400 text-sm font-medium">
                                                                            <AlertCircle size={14} />
                                                                            <span>Annulation non disponible (Délai de 2 jours dépassé)</span>
                                                                        </div>
                                                                    )
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                        
                        {/* Confirmation Modal */}
                        {showConfirmModal && (
                            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                                <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-xl font-bold text-gray-900">Confirmer l'annulation</h3>
                                        <button 
                                            onClick={() => setShowConfirmModal(null)} 
                                            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>
                                    
                                    <p className="text-gray-600 mb-6">
                                        Êtes-vous sûr de vouloir annuler votre réservation pour "<strong>{showConfirmModal.event.title}</strong>" ?
                                    </p>
                                    
                                    <div className="flex gap-3">
                                        <button 
                                            onClick={() => setShowConfirmModal(null)} 
                                            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                                        >
                                            Annuler
                                        </button>
                                        <button 
                                            onClick={() => cancelReservation(showConfirmModal.id)} 
                                            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors"
                                        >
                                            Confirmer l'annulation
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="mt-12">
                            <RecommendationsSection />
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
};

export default Profile;