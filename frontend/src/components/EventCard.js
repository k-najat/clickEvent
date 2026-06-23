import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Tag } from 'lucide-react';

const EventCard = ({ event }) => {
    const formattedDate = new Date(event.date).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });

    return (
        <div className="vibe-card group overflow-hidden flex flex-col h-full">
            <Link to={`/events/${event.id}`} className="relative overflow-hidden aspect-[16/9]">
                <img 
                    src={event.image || 'https://via.placeholder.com/400x225?text=Event'} 
                    alt={event.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute top-3 right-3">
                    <span className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-vibe-primary font-bold text-sm shadow-sm">
                        Dès {event.prix} DH
                    </span>
                </div>
            </Link>
            
            <div className="p-5 flex flex-col flex-grow">
                <div className="flex items-center gap-2 mb-3">
                    <span className="bg-vibe-primary/10 text-vibe-primary text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded">
                        {event.categorie}
                    </span>
                    <div className="flex items-center text-gray-400 text-xs">
                        <Calendar size={12} className="mr-1" />
                        {formattedDate}
                    </div>
                </div>

                <Link to={`/events/${event.id}`} className="block">
                    <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-vibe-primary transition-colors line-clamp-1">
                        {event.title}
                    </h3>
                </Link>

                <div className="flex items-center text-gray-500 text-sm mb-4 mt-auto">
                    <MapPin size={14} className="mr-1 text-vibe-primary" />
                    <span className="line-clamp-1">{event.lieu}</span>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                    <div className="flex -space-x-2">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="w-7 h-7 rounded-full border-2 border-white bg-gray-200 overflow-hidden">
                                <img src={`https://i.pravatar.cc/100?u=${event.id}-${i}`} alt="user" />
                            </div>
                        ))}
                        <div className="w-7 h-7 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-400">
                            +12
                        </div>
                    </div>
                    <Link to={`/events/${event.id}`} className="text-vibe-primary font-bold text-sm hover:underline">
                        Détails
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default EventCard;
