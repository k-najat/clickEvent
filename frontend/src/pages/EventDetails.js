import React, { useState, useEffect, Suspense, lazy } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { MapPin, Calendar, Star, Ticket, ChevronLeft, ShieldCheck, Clock, Send } from 'lucide-react';
import { analyzeSentiment } from '../services/gemini';

// Lazy load map to avoid SSR issues
const EventMap = lazy(() => import('../components/EventMap'));

const EventDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [reviewForm, setReviewForm] = useState({ note: 5, commentaire: '' });
    const [reviewLoading, setReviewLoading] = useState(false);
    const [reviewError, setReviewError] = useState('');
    const [reviewSuccess, setReviewSuccess] = useState(false);

    useEffect(() => {
        fetchEvent();
    }, [id]);

    const fetchEvent = async () => {
        try {
            const res = await api.get(`/events/${id}`);
            setEvent(res.data);
            if (res.data.ticket_types && res.data.ticket_types.length > 0) {
                setSelectedTicket(res.data.ticket_types[0]);
            }
            setLoading(false);
        } catch (err) {
            console.error(err);
            navigate('/');
        }
    };

    const handleBooking = () => {
        if (!user) {
            navigate('/login');
            return;
        }
        navigate(`/checkout/${id}`, { state: { ticket: selectedTicket } });
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!user) { navigate('/login'); return; }
        setReviewLoading(true);
        setReviewError('');
        try {
            // Analyse sentiment en parallèle
            let sentiment = null;
            if (reviewForm.commentaire.trim()) {
                try {
                    sentiment = await analyzeSentiment(reviewForm.commentaire);
                } catch { /* silently ignore if AI fails */ }
            }

            await api.post('/reviews', {
                event_id: id,
                note: reviewForm.note,
                commentaire: reviewForm.commentaire,
                sentiment: sentiment,
            });
            const updated = await api.get(`/events/${id}`);
            setEvent(updated.data);
            setReviewSuccess(true);
            setReviewForm({ note: 5, commentaire: '' });
        } catch (err) {
            setReviewError(err.response?.data?.message || 'Erreur lors de l\'envoi de l\'avis.');
        } finally {
            setReviewLoading(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-vibe-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    const formattedDate = new Date(event.date).toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    const formattedTime = new Date(event.date).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit'
    });

    return (
        <div className="bg-white">
            {/* Header / Navigation */}
            <div className="container mx-auto px-4 py-4">
                <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-vibe-primary font-medium transition-colors">
                    <ChevronLeft size={20} />
                    Retour aux événements
                </button>
            </div>

            {/* Banner Section */}
            <div className="relative h-[400px] md:h-[500px] overflow-hidden">
                <img 
                    src={event.image || 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1600&q=80'} 
                    alt={event.title}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-0 left-0 w-full p-8 md:p-16">
                    <div className="container mx-auto">
                        <span className="bg-vibe-primary text-white text-xs font-bold uppercase tracking-widest px-3 py-1 rounded mb-4 inline-block">
                            {event.categorie}
                        </span>
                        <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-4 max-w-4xl">
                            {event.title}
                        </h1>
                        <div className="flex flex-wrap gap-6 text-white/90 font-medium">
                            <div className="flex items-center gap-2">
                                <Calendar size={20} className="text-vibe-primary" />
                                {formattedDate}
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock size={20} className="text-vibe-primary" />
                                {formattedTime}
                            </div>
                            <div className="flex items-center gap-2">
                                <MapPin size={20} className="text-vibe-primary" />
                                {event.lieu}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Left Column: Content */}
                    <div className="lg:col-span-2">
                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">À propos de l'événement</h2>
                            <p className="text-gray-600 text-lg leading-relaxed mb-8">
                                {event.description}
                            </p>
                        </section>

                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">Lieu & Emplacement</h2>
                            {/* Leaflet real map */}
                            <Suspense fallback={
                                <div style={{ height: 300, background: '#EBF3FE', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <span style={{ color: '#1A73E8', fontWeight: 600 }}>Chargement de la carte...</span>
                                </div>
                            }>
                                <EventMap
                                    lieu={event.lieu}
                                    latitude={event.latitude}
                                    longitude={event.longitude}
                                    title={event.title}
                                />
                            </Suspense>
                        </section>

                        <section className="mb-12">
                            <div className="vibe-card p-8 flex flex-col md:flex-row gap-8 items-center">
                                <img 
                                    src="/najat.jpeg"
                                    alt="KHATIB Najat"
                                    className="w-24 h-24 rounded-full object-cover ring-4 ring-blue-100"
                                    style={{ border: '3px solid #1A73E8' }}
                                />
                                <div className="text-center md:text-left">
                                    <h3 className="text-xl font-bold text-gray-900 mb-1">KHATIB Najat</h3>
                                    <p style={{ color: '#1A73E8', fontWeight: 600, fontSize: '0.8rem', marginBottom: 8 }}>
                                        &#127919; Organisatrice & Responsable Événements
                                    </p>
                                    <p className="text-gray-500 mb-4 max-w-lg" style={{ fontSize: '0.9rem' }}>
                                        Passionnée par l'organisation d'événements culturels et technologiques au Maroc. 
                                        Engagée à offrir des expériences inoubliables et à connecter les communautés.
                                    </p>
                                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                        <span style={{ background: '#EBF3FE', color: '#1A73E8', padding: '4px 12px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 600 }}>
                                            ClickEvent
                                        </span>
                                        <span style={{ background: '#D1FAE5', color: '#065F46', padding: '4px 12px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 600 }}>
                                            &#10003; Organisatrice vérifiée
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Reviews Section */}
                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                                Avis ({event.reviews?.length || 0})
                                {event.average_rating > 0 && (
                                    <span className="text-lg font-normal text-gray-500 flex items-center gap-1">
                                        <Star size={18} className="text-yellow-400 fill-yellow-400" />
                                        {Number(event.average_rating).toFixed(1)}
                                    </span>
                                )}
                            </h2>
                            <p className="text-gray-400 text-sm mb-6">Partagez votre expérience avec la communauté.</p>

                            {/* Review Form */}
                            {user ? (
                                <div className="vibe-card p-6 mb-6">
                                    <h3 className="font-bold text-gray-900 mb-4">Laisser un avis</h3>
                                    {reviewSuccess && (
                                        <div className="mb-4 bg-green-50 border-l-4 border-green-500 p-3 text-green-700 text-sm rounded-lg">
                                            Votre avis a été publié avec succès !
                                        </div>
                                    )}
                                    {reviewError && (
                                        <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-3 text-sm rounded-lg" style={{ color: reviewError.includes('réservé') ? '#92400E' : '#DC2626', background: reviewError.includes('réservé') ? '#FEF3C7' : '#FEE2E2', borderColor: reviewError.includes('réservé') ? '#D97706' : '#F87171' }}>
                                            {reviewError.includes('réservé')
                                                ? 'Vous devez avoir réservé cet événement pour laisser un avis.'
                                                : reviewError}
                                        </div>
                                    )}
                                    <form onSubmit={handleReviewSubmit}>
                                        <div className="flex items-center gap-2 mb-4">
                                            <span className="text-sm font-semibold text-gray-700 mr-2">Note :</span>
                                            {[1, 2, 3, 4, 5].map(star => (
                                                <button
                                                    key={star}
                                                    type="button"
                                                    onClick={() => setReviewForm({ ...reviewForm, note: star })}
                                                    className="focus:outline-none"
                                                >
                                                    <Star
                                                        size={28}
                                                        className={star <= reviewForm.note ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                        <textarea
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-vibe-primary/20 focus:border-vibe-primary resize-none mb-4"
                                            rows={3}
                                            placeholder="Partagez votre expérience..."
                                            value={reviewForm.commentaire}
                                            onChange={e => setReviewForm({ ...reviewForm, commentaire: e.target.value })}
                                        />
                                        <button
                                            type="submit"
                                            disabled={reviewLoading}
                                            className="vibe-btn-primary flex items-center gap-2 py-3 px-6 disabled:opacity-60"
                                        >
                                            {reviewLoading
                                                ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                : <Send size={16} />
                                            }
                                            Publier l'avis
                                        </button>
                                    </form>
                                </div>
                            ) : (
                                <div className="vibe-card p-5 mb-6 text-center text-gray-500 text-sm">
                                    <button onClick={() => navigate('/login')} className="text-vibe-primary font-bold hover:underline">
                                        Connectez-vous
                                    </button>{' '}pour laisser un avis.
                                </div>
                            )}

                            {/* Reviews List */}
                            <div className="space-y-4">
                                {event.reviews && event.reviews.length > 0 ? (
                                    event.reviews.map(review => (
                                        <div key={review.id} className="vibe-card p-6">
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-vibe-primary/10 text-vibe-primary flex items-center justify-center font-bold text-sm">
                                                        {review.user?.nom?.charAt(0) || '?'}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-900 text-sm">{review.user?.nom || 'Utilisateur'}</p>
                                                        <p className="text-xs text-gray-400">
                                                            {new Date(review.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    {[1, 2, 3, 4, 5].map(s => (
                                                        <Star key={s} size={14} className={s <= review.note ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'} />
                                                    ))}
                                                </div>
                                            </div>
                                            {review.commentaire && (
                                                <p className="text-gray-600 text-sm leading-relaxed">{review.commentaire}</p>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-gray-400 text-sm">
                                        Aucun avis pour le moment. Soyez le premier !
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>

                    {/* Right Column: Tickets */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24">
                            <div className="vibe-card p-8 shadow-2xl border-vibe-primary/10 ring-1 ring-vibe-primary/5">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">Billetterie</h2>
                                
                                <div className="space-y-4 mb-8">
                                    {event.ticket_types ? event.ticket_types.map((ticket, idx) => (
                                        <div 
                                            key={idx}
                                            onClick={() => setSelectedTicket(ticket)}
                                            className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                                                selectedTicket?.name === ticket.name 
                                                ? 'border-vibe-primary bg-vibe-primary/5 shadow-sm' 
                                                : 'border-gray-100 hover:border-vibe-primary/30'
                                            }`}
                                        >
                                            <div className="flex justify-between items-start mb-1">
                                                <h3 className="font-bold text-gray-900">{ticket.name}</h3>
                                                <div className="text-right">
                                                    {event.has_loyalty_discount && (
                                                        <span className="text-gray-400 line-through text-xs mr-2">{ticket.price_original} DH</span>
                                                    )}
                                                    <span className="text-vibe-primary font-bold">{ticket.price} DH</span>
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-400">{ticket.description}</p>
                                        </div>
                                    )) : (
                                        <div 
                                            onClick={() => setSelectedTicket({ name: 'Admission Générale', price: event.prix, price_original: event.prix_original })}
                                            className={`p-4 rounded-xl border-2 cursor-pointer transition-all border-vibe-primary bg-vibe-primary/5 shadow-sm`}
                                        >
                                            <div className="flex justify-between items-start mb-1">
                                                <h3 className="font-bold text-gray-900">Admission Générale</h3>
                                                <div className="text-right">
                                                    {event.has_loyalty_discount && (
                                                        <span className="text-gray-400 line-through text-xs mr-2">{event.prix_original} DH</span>
                                                    )}
                                                    <span className="text-vibe-primary font-bold">{event.prix} DH</span>
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-400">Accès à toutes les zones.</p>
                                        </div>
                                    )}
                                </div>

                                <div className="bg-gray-50 p-4 rounded-xl mb-8 flex justify-between items-center">
                                    <span className="text-gray-500 font-medium">Prix Total :</span>
                                    {event.has_loyalty_discount ? (
                                        <div className="text-right flex flex-col items-end">
                                            <span className="text-gray-400 line-through text-sm">{selectedTicket?.price_original || event.prix_original} DH</span>
                                            <span className="text-2xl font-extrabold text-vibe-primary">{selectedTicket?.price || event.prix} DH</span>
                                            <span className="text-[10px] bg-yellow-100 text-yellow-800 font-bold px-2 py-0.5 rounded mt-1">Réduction fidélité -70%</span>
                                        </div>
                                    ) : (
                                        <span className="text-2xl font-extrabold text-vibe-primary">{selectedTicket?.price || event.prix} DH</span>
                                    )}
                                </div>

                                <button 
                                    onClick={handleBooking}
                                    className="w-full vibe-btn-primary py-4 text-lg mb-6 shadow-xl shadow-vibe-primary/20"
                                >
                                    Réserver Maintenant
                                </button>

                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <ShieldCheck size={16} className="text-green-500" />
                                        Billets Vérifiés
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

export default EventDetails;