# ClickEvent — Plateforme de Réservation d'Evenements

**Plateforme web moderne de decouverte et reservation d'evenements au Maroc**
React.js • Laravel 12 • MySQL • Gemini AI • Leaflet Maps

---

## Table des Matieres

- [Apercu du Projet](#apercu-du-projet)
- [Fonctionnalites](#fonctionnalites)
- [Architecture Technique](#architecture-technique)
- [Structure du Projet](#structure-du-projet)
- [Installation](#installation)
- [Configuration](#configuration)
- [Lancement](#lancement)
- [API Endpoints](#api-endpoints)
- [Comptes de Test](#comptes-de-test)

---

## Apercu du Projet

**ClickEvent** est une application web complete de gestion et reservation d'evenements. Elle permet aux utilisateurs de decouvrir des evenements culturels, sportifs et technologiques au Maroc, de reserver des billets en ligne et de recevoir des recommandations personnalisees.

### Problematique resolue
- Centralisation de la decouverte d'evenements
- Reservation en ligne avec billet numerique PDF + QR Code
- Recommandations intelligentes basees sur l'historique
- Tableau de bord administrateur complet

---

## Fonctionnalites

### Cote Client

| Fonctionnalite | Description |
|---|---|
| Catalogue | Parcourir et filtrer les evenements par categorie, lieu, prix |
| Reservation | Reserver un billet et recevoir un PDF avec QR Code |
| Avis | Laisser un avis apres participation |
| Recommandations | Suggestions personnalisees apres 3 participations |
| Notifications | Alertes pour nouveaux evenements correspondant aux preferences |
| Fidelite | Ticket gratuit apres 3 reservations |
| Carte | Localisation interactive des evenements (Leaflet) |

### Cote Administrateur

| Fonctionnalite | Description |
|---|---|
| Dashboard | Statistiques : revenus, reservations, clients, evenements |
| CRUD Evenements | Creer, modifier, supprimer des evenements |
| IA Gemini | Generation automatique de descriptions |
| Reservations | Consulter et supprimer les reservations |
| Clients | Gerer les comptes clients |
| Moderation | Supprimer les avis inappropries |

---

## Architecture Technique

```
+-----------------------------------------------------+
|                   Frontend                          |
|         React.js (CRA) + Tailwind CSS               |
|    Components: Navbar, EventMap, NotificationBell   |
|    Pages: Home, Explore, EventDetails, Dashboard    |
+------------------+----------------------------------+
                   |  HTTP REST API (Bearer Token)
+------------------v----------------------------------+
|                   Backend                           |
|              Laravel 12 (PHP 8.2)                   |
|   Middlewares: IsAuth, IsAdmin                      |
|   Controllers: Auth, Event, Reservation, Review    |
|   Controllers: Admin, Recommendation, Gemini       |
+------------------+----------------------------------+
                   |
+------------------v----------------------------------+
|              Base de Donnees                        |
|                  MySQL                              |
|  Tables: users, events, reservations, reviews,     |
|          notifications, user_preferences           |
+-----------------------------------------------------+
```

### Stack Technologique

| Composant | Technologie | Version |
|---|---|---|
| Frontend | React.js | 19.x |
| CSS | Tailwind CSS | 3.x |
| HTTP Client | Axios | 1.9.x |
| Cartes | Leaflet + React-Leaflet | 1.9.x |
| Backend | Laravel | 12.x |
| Base de donnees | MySQL | 9.x |
| PDF | DomPDF (barryvdh) | 3.x |
| QR Code | SimpleSoftwareIO | 4.x |
| IA | Google Gemini API | gemini-2.0-flash-lite |

---

## Structure du Projet

```
synthese/
+-- backend/                          # Laravel API
|   +-- app/
|   |   +-- Http/
|   |   |   +-- Controllers/
|   |   |   |   +-- AuthController.php
|   |   |   |   +-- EventController.php
|   |   |   |   +-- ReservationController.php
|   |   |   |   +-- ReviewController.php
|   |   |   |   +-- DashboardController.php
|   |   |   |   +-- AdminController.php
|   |   |   |   +-- RecommendationController.php
|   |   |   |   +-- GeminiController.php
|   |   |   +-- Middleware/
|   |   |       +-- IsAuth.php
|   |   |       +-- IsAdmin.php
|   |   +-- Models/
|   |       +-- User.php
|   |       +-- Event.php
|   |       +-- Reservation.php
|   |       +-- Review.php
|   |       +-- Notification.php
|   |       +-- UserPreference.php
|   +-- database/
|   |   +-- migrations/
|   |   +-- seeders/
|   |       +-- EventSeeder.php
|   +-- routes/
|       +-- api.php
|
+-- frontend/                         # React App
|   +-- public/
|   |   +-- najat.jpeg
|   +-- src/
|       +-- components/
|       |   +-- Navbar.js
|       |   +-- EventMap.js
|       |   +-- NotificationBell.js
|       |   +-- WelcomeModal.js
|       |   +-- RecommendationsSection.js
|       |   +-- LoyaltyModal.js
|       +-- pages/
|       |   +-- Home.js
|       |   +-- Explore.js
|       |   +-- EventDetails.js
|       |   +-- Checkout.js
|       |   +-- Profile.js
|       |   +-- Dashboard.js
|       |   +-- Login.js
|       |   +-- Register.js
|       +-- services/
|       |   +-- api.js
|       |   +-- gemini.js
|       +-- context/
|           +-- AuthContext.js
|
+-- diagrams/
    +-- UseCaseDiagram.puml
    +-- ClassDiagram.puml
    +-- SequenceDiagram_UserRegistration.puml
    +-- SequenceDiagram_EventBooking.puml
    +-- SequenceDiagram_TicketDownload.puml
    +-- architecture.md
```

---

## Installation

### Prerequis
- PHP >= 8.2
- Composer
- Node.js >= 18
- MySQL
- XAMPP (recommande)

### 1. Cloner le projet
```bash
git clone <repo-url>
cd synthese
```

### 2. Backend Laravel
```bash
cd backend

# Installer les dependances
composer install

# Copier le fichier d'environnement
copy .env.example .env

# Generer la cle applicative
php artisan key:generate

# Executer les migrations
php artisan migrate

# Remplir la base avec les donnees de test
php artisan db:seed --class=EventSeeder
```

### 3. Frontend React
```bash
cd frontend

# Installer les dependances
npm install
```

---

## Configuration

### Fichier `backend/.env`

```env
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=eventsynthese
DB_USERNAME=root
DB_PASSWORD=votre_mot_de_passe

GEMINI_API_KEY=votre_cle_gemini
```

### Obtenir une cle Gemini (gratuit)
1. Aller sur https://aistudio.google.com/app/apikey
2. Creer un projet et generer une cle
3. L'ajouter dans `.env` : `GEMINI_API_KEY=AIzaSy...`

---

## Lancement

Ouvrir 2 terminaux :

```bash
# Terminal 1 — Backend (Laravel)
cd backend
php artisan serve
# http://127.0.0.1:8000

# Terminal 2 — Frontend (React)
cd frontend
npm start
# http://localhost:3000
```

---

## API Endpoints

### Routes Publiques
| Methode | Endpoint | Description |
|---|---|---|
| POST | /api/register | Inscription |
| POST | /api/login | Connexion |
| GET | /api/events | Liste des evenements |
| GET | /api/events/{id} | Detail d'un evenement |

### Routes Protegees (Bearer Token requis)
| Methode | Endpoint | Description |
|---|---|---|
| GET | /api/me | Profil utilisateur |
| POST | /api/logout | Deconnexion |
| GET | /api/reservations | Mes reservations |
| POST | /api/reservations | Nouvelle reservation |
| GET | /api/reservations/{id}/ticket | Telecharger billet PDF |
| POST | /api/reviews | Laisser un avis |
| DELETE | /api/reviews/{id} | Supprimer un avis |
| GET | /api/loyalty/status | Statut fidelite |
| GET | /api/recommendations | Recommandations personnalisees |
| GET | /api/notifications | Mes notifications |

### Routes Admin uniquement
| Methode | Endpoint | Description |
|---|---|---|
| POST | /api/events | Creer un evenement |
| PUT | /api/events/{id} | Modifier un evenement |
| DELETE | /api/events/{id} | Supprimer un evenement |
| GET | /api/admin/stats | Statistiques dashboard |
| GET | /api/admin/users | Liste des clients |
| DELETE | /api/admin/users/{id} | Supprimer un client |
| GET | /api/admin/reservations | Toutes les reservations |
| DELETE | /api/admin/reservations/{id} | Supprimer une reservation |
| GET | /api/admin/reviews | Tous les avis |
| DELETE | /api/admin/reviews/{id} | Supprimer un avis |
| POST | /api/ai/generate-description | Generer description IA |

---

## Comptes de Test

Apres execution de `php artisan db:seed --class=EventSeeder` :

| Role | Email | Mot de passe |
|---|---|---|
| Administrateur | admin@event.com | password |
| Client | client@event.com | password |

---

## Base de Donnees

| Table | Description |
|---|---|
| users | Utilisateurs (admin + clients) |
| events | Evenements avec categories |
| reservations | Billets reserves |
| reviews | Avis et notes |
| notifications | Notifications utilisateurs |
| user_preferences | Preferences pour recommandations |

---

## Systeme de Recommandations

Le systeme analyse l'historique de l'utilisateur :

1. Moins de 3 reservations : Affiche une barre de progression
2. 3 reservations ou plus : Calcule les categories preferees
3. Affichage : Section "Recommandes pour vous" sur la page d'accueil
4. Notifications : Alerte quand un nouvel evenement correspond aux preferences

---

## Programme de Fidelite

- Apres 3 reservations : Ticket gratuit au choix
- La progression est visible dans le profil
- Un modal apparait automatiquement pour reclamer le ticket

---

## Auteure

**KHATIB Najat**
Organisatrice et Responsable Evenements
Projet de fin de formation — 2026

---

Made with passion in Morocco
