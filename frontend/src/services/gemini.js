import api from './api';

// Générer une description d'événement à partir de mots-clés
export const generateDescription = async (keywords) => {
    const res = await api.post('/ai/generate-description', { keywords });
    return res.data.description;
};

// Analyser le sentiment d'un commentaire
export const analyzeSentiment = async (commentaire) => {
    const res = await api.post('/ai/analyze-sentiment', { commentaire });
    return res.data.sentiment; // "Positif" ou "Négatif"
};
