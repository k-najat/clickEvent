import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, CreditCard, ShieldCheck, Lock, CheckCircle, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import LoyaltyModal from '../components/LoyaltyModal';

const Checkout = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { ticket } = location.state || {};
    const { user } = useAuth();

    const [event, setEvent] = useState(null);
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', phone: '',
        cardNumber: '', expiry: '', cvc: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [reservation, setReservation] = useState(null); // success state
    const [showLoyalty, setShowLoyalty] = useState(false);

    useEffect(() => {
        if (!ticket) {
            navigate(`/events/${id}`);
            return;
        }
        api.get(`/events/${id}`)
            .then(res => setEvent(res.data))
            .catch(() => navigate('/'));
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await api.post('/reservations', {
                event_id: id,
                places: 1,
                ticket_type: ticket.name
            });
            setReservation(res.data);
            
            // Vérifier si l'utilisateur a obtenu une carte de fidélité après cette réservation
            if (user) {
                const loyaltyRes = await api.get('/loyalty/status');
                if (loyaltyRes.data.has_loyalty_card) {
                    const loyaltyKey = `loyalty_modal_shown_${user.id}`;
                    if (!localStorage.getItem(loyaltyKey)) {
                        setShowLoyalty(true);
                    }
                }
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la réservation. Veuillez réessayer.');
        } finally {
            setLoading(false);
        }
    };
    
    const handleLoyaltyClose = () => {
        if (user) {
            localStorage.setItem(`loyalty_modal_shown_${user.id}`, '1');
        }
        setShowLoyalty(false);
    };

    const downloadTicket = async () => {
        try {
            const res = await api.get(`/reservations/${reservation.id}/ticket`, {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `ticket-${reservation.ticket_ref}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            setError('Erreur lors du téléchargement du billet.');
        }
    };

    // ---- Success Screen ----
    if (reservation) {
        return (
            <>
                <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-10 max-w-md w-full text-center">
                        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle size={40} className="text-green-500" />
                        </div>
                        <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Réservation Confirmée !</h2>
                        <p className="text-gray-500 mb-6">
                            Votre billet a été généré avec succès. Référence :
                        </p>
                        <div className="bg-gray-50 rounded-xl px-6 py-4 mb-8 font-mono font-bold text-vibe-primary text-lg tracking-widest border border-vibe-primary/10">
                            {reservation.ticket_ref}
                        </div>
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={downloadTicket}
                                className="w-full vibe-btn-primary py-4 flex items-center justify-center gap-2 shadow-lg shadow-vibe-primary/20"
                            >
                                <Download size={18} />
                                Télécharger mon Billet PDF
                            </button>
                            <button
                                onClick={() => navigate('/profile')}
                                className="w-full py-3 rounded-full border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
                            >
                                Voir mes Billets
                            </button>
                        </div>
                    </div>
                </div>
                {showLoyalty && <LoyaltyModal onClose={handleLoyaltyClose} />}
            </>
        );
    }

    if (!event) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-vibe-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    const ticketPrice = Number(ticket?.price || event.prix || 0);
    const total = ticketPrice;

    return (
        <div className="bg-gray-50 min-h-screen py-12">
            <div className="container mx-auto px-4">
                <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-vibe-primary font-medium mb-8 transition-colors">
                    <ChevronLeft size={20} />
                    Retour à l'événement
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Left Column: Form */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Personal Details */}
                        <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-8 h-8 bg-vibe-primary text-white rounded-full flex items-center justify-center font-bold text-sm">1</div>
                                <h2 className="text-2xl font-bold text-gray-900">Détails Personnels</h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Prénom</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-vibe-primary/20 focus:border-vibe-primary"
                                        placeholder="Jean"
                                        value={formData.firstName}
                                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Nom</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-vibe-primary/20 focus:border-vibe-primary"
                                        placeholder="Dupont"
                                        value={formData.lastName}
                                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Adresse Email</label>
                                    <input
                                        type="email"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-vibe-primary/20 focus:border-vibe-primary"
                                        placeholder="jean.dupont@exemple.com"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Numéro de Téléphone</label>
                                    <input
                                        type="tel"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-vibe-primary/20 focus:border-vibe-primary"
                                        placeholder="+212 600 000 000"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Payment */}
                        <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-8 h-8 bg-vibe-primary text-white rounded-full flex items-center justify-center font-bold text-sm">2</div>
                                <h2 className="text-2xl font-bold text-gray-900">Paiement Sécurisé</h2>
                            </div>

                            {error && (
                                <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 text-red-700 text-sm rounded-lg">
                                    {error}
                                </div>
                            )}

                            <div className="bg-gray-50 p-4 rounded-xl mb-8 flex items-center gap-4 border border-gray-100">
                                <button type="button" className="bg-white px-6 py-2 rounded-lg shadow-sm border border-vibe-primary/20 flex items-center gap-2 text-sm font-bold text-vibe-primary">
                                    <CreditCard size={18} /> Carte Bancaire
                                </button>
                                <button type="button" className="px-6 py-2 rounded-lg flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">
                                    PayPal
                                </button>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Numéro de Carte</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-vibe-primary/20 focus:border-vibe-primary"
                                            placeholder="0000 0000 0000 0000"
                                            maxLength={19}
                                            value={formData.cardNumber}
                                            onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
                                            required
                                        />
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-2">
                                            <div className="w-8 h-5 bg-gray-200 rounded"></div>
                                            <div className="w-8 h-5 bg-gray-200 rounded"></div>
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Date d'expiration</label>
                                        <input
                                            type="text"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-vibe-primary/20 focus:border-vibe-primary"
                                            placeholder="MM/AA"
                                            maxLength={5}
                                            value={formData.expiry}
                                            onChange={(e) => setFormData({ ...formData, expiry: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">CVC</label>
                                        <input
                                            type="text"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-vibe-primary/20 focus:border-vibe-primary"
                                            placeholder="000"
                                            maxLength={4}
                                            value={formData.cvc}
                                            onChange={(e) => setFormData({ ...formData, cvc: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 flex items-center gap-2 text-gray-400 text-xs">
                                <Lock size={14} />
                                Vos informations de paiement sont cryptées et sécurisées.
                            </div>
                        </section>
                    </div>

                    {/* Right Column: Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24">
                            <div className="bg-white p-8 rounded-2xl shadow-xl border border-vibe-primary/10">
                                <h2 className="text-xl font-bold text-gray-900 mb-6">Résumé de la Commande</h2>

                                <div className="flex gap-4 mb-6">
                                    <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                                        <img
                                            src={event.image || 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=200&q=80'}
                                            alt={event.title}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 text-sm mb-1 line-clamp-2">{event.title}</h3>
                                        <p className="text-vibe-primary text-xs font-bold uppercase tracking-wider">
                                            {ticket?.name || 'Standard'}
                                            {event.has_loyalty_discount && (
                                                <span className="ml-2 bg-yellow-100 text-yellow-800 text-[9px] font-extrabold px-2 py-0.5 rounded">VIP -70%</span>
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <div className="py-6 border-y border-gray-100 mb-6">
                                    <div className="flex justify-between text-sm items-center">
                                        <span className="text-gray-500">Prix du billet</span>
                                        {event.has_loyalty_discount ? (
                                            <div className="text-right">
                                                <span className="text-gray-400 line-through text-xs mr-2">{ticket?.price_original || event.prix_original} DH</span>
                                                <span className="font-bold text-gray-900">{ticketPrice} DH</span>
                                            </div>
                                        ) : (
                                            <span className="font-bold text-gray-900">{ticketPrice} DH</span>
                                        )}
                                    </div>
                                    {event.has_loyalty_discount && (
                                        <div className="flex justify-between text-xs text-yellow-700 mt-2 font-semibold">
                                            <span>Réduction fidélité</span>
                                            <span>-70%</span>
                                        </div>
                                    )}
                                </div>

                                <div className="flex justify-between items-center mb-8">
                                    <span className="text-lg font-bold text-gray-900">Total</span>
                                    <span className="text-3xl font-extrabold text-vibe-primary">{total.toFixed(2)} DH</span>
                                </div>

                                <button
                                    onClick={handleSubmit}
                                    disabled={loading}
                                    className="w-full vibe-btn-primary py-4 text-lg shadow-xl shadow-vibe-primary/20 flex items-center justify-center gap-2 disabled:opacity-60"
                                >
                                    {loading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            Traitement...
                                        </>
                                    ) : (
                                        <>
                                            <ShieldCheck size={20} />
                                            Confirmer la Réservation
                                        </>
                                    )}
                                </button>

                                <div className="mt-6 flex flex-col items-center gap-2">
                                    <div className="flex items-center gap-2 text-xs text-gray-400">
                                        <ShieldCheck size={14} className="text-green-500" />
                                        Garantie Billet 100%
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
