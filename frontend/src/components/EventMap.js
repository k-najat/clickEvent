import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// Fix leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom blue marker
const blueIcon = new L.Icon({
    iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    iconSize:    [25, 41],
    iconAnchor:  [12, 41],
    popupAnchor: [1, -34],
});

// Geocode via Nominatim (OpenStreetMap) — gratuit, sans clé
const geocode = async (lieu) => {
    if (!lieu) return null;
    try {
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(lieu + ', Maroc')}&format=json&limit=1`;
        const res = await fetch(url, { headers: { 'Accept-Language': 'fr' } });
        const data = await res.json();
        if (data.length > 0) {
            return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon), display: data[0].display_name };
        }
    } catch (e) { console.error('Geocode error:', e); }
    return null;
};

export default function EventMap({ lieu, latitude, longitude, title }) {
    const [coords,  setCoords]  = useState(null);
    const [loading, setLoading] = useState(true);
    const [error,   setError]   = useState(false);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            setError(false);

            // 1. Si des coordonnées sont déjà disponibles dans la DB
            if (latitude && longitude) {
                setCoords({ lat: parseFloat(latitude), lng: parseFloat(longitude), display: lieu });
                setLoading(false);
                return;
            }

            // 2. Geocoder le nom du lieu
            if (lieu) {
                const result = await geocode(lieu);
                if (result) {
                    setCoords(result);
                } else {
                    setError(true);
                }
            } else {
                setError(true);
            }
            setLoading(false);
        };
        load();
    }, [lieu, latitude, longitude]);

    if (loading) return (
        <div style={{ height: 280, background: '#EBF3FE', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
            <div style={{ width: 36, height: 36, border: '3px solid #1A73E8', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <span style={{ color: '#1A73E8', fontSize: '0.875rem', fontWeight: 600 }}>Chargement de la carte...</span>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );

    if (error || !coords) return (
        <div style={{ height: 200, background: '#f8faff', borderRadius: 20, border: '2px dashed #e8f0fe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: '1.5rem' }}>&#128205;</span>
            <span style={{ color: '#9ca3af', fontSize: '0.875rem' }}>Localisation : <strong style={{ color: '#374151' }}>{lieu || 'Non précisée'}</strong></span>
        </div>
    );

    return (
        <div>
            {/* Leaflet CSS inline */}
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" />

            <div style={{ height: 300, borderRadius: 20, overflow: 'hidden', boxShadow: '0 4px 24px rgba(26,115,232,0.12)', border: '1px solid #e8f0fe' }}>
                <MapContainer
                    center={[coords.lat, coords.lng]}
                    zoom={14}
                    style={{ height: '100%', width: '100%' }}
                    scrollWheelZoom={false}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={[coords.lat, coords.lng]} icon={blueIcon}>
                        <Popup>
                            <div style={{ fontFamily: 'Inter, sans-serif', minWidth: 160 }}>
                                <strong style={{ color: '#1A73E8', display: 'block', marginBottom: 4 }}>{title}</strong>
                                <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>&#128205; {lieu}</span>
                            </div>
                        </Popup>
                    </Marker>
                </MapContainer>
            </div>

            {/* Open in Google Maps link */}
            <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lieu + ', Maroc')}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 10, color: '#1A73E8', fontWeight: 600, fontSize: '0.8rem', textDecoration: 'none' }}
            >
                &#128506; Ouvrir dans Google Maps
            </a>
        </div>
    );
}
