<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use App\Models\Event;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class EventSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // ─── Utilisateurs ────────────────────────────────────────────────────
        User::updateOrCreate(
            ['email' => 'admin@event.com'],
            [
                'nom'       => 'Admin ClickEvent',
                'password'  => Hash::make('password'),
                'role'      => 'admin',
                'api_token' => Str::random(60),
            ]
        );

        User::updateOrCreate(
            ['email' => 'client@event.com'],
            [
                'nom'       => 'John Doe',
                'password'  => Hash::make('password'),
                'role'      => 'client',
                'api_token' => Str::random(60),
            ]
        );

        // ─── Events ──────────────────────────────────────────────────────────
        $events = [
            [
                'title'          => 'Festival Neon Aurora',
                'description'    => 'Découvrez la convergence de l\'art numérique et de la musique électronique au Neon Aurora. Un événement immersif de trois jours au cœur de Casablanca.',
                'prix'           => 250,
                'date'           => now()->addDays(10),
                'categorie'      => 'Musique',
                'capacite'       => 500,
                'lieu'           => 'Anfa Park, Casablanca',
                'status'         => 'ouvert',
                'image'          => 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=800&q=80',
                'organizer_name' => 'VibePulse Productions',
                'organizer_bio'  => 'Organisateur de festivals mondiaux. Dédié à la création d\'environnements musicaux immersifs.',
                'ticket_types'   => [
                    ['name' => 'Admission Générale', 'price' => 250, 'description' => 'Accès à toutes les scènes.'],
                    ['name' => 'Expérience VIP',     'price' => 750, 'description' => 'Entrée prioritaire, lounge VIP et vue premium.'],
                    ['name' => 'Pass Étudiant',      'price' => 150, 'description' => 'Valide avec une carte étudiant.'],
                ],
            ],
            [
                'title'          => 'Atelier de Poterie Moderne',
                'description'    => 'Libérez votre créativité dans notre atelier de poterie moderne. Apprenez les techniques de base et avancées avec des maîtres céramistes.',
                'prix'           => 150,
                'date'           => now()->addDays(5),
                'categorie'      => 'Workshop',
                'capacite'       => 20,
                'lieu'           => 'Maarif, Casablanca',
                'status'         => 'ouvert',
                'image'          => 'https://images.unsplash.com/photo-1565191999001-551c187427bb?auto=format&fit=crop&w=800&q=80',
                'organizer_name' => 'Clay & Co',
                'organizer_bio'  => 'Un studio créatif axé sur la poterie et les arts céramiques.',
                'ticket_types'   => [
                    ['name' => 'Billet Standard', 'price' => 150, 'description' => 'Inclut tout le matériel.'],
                ],
            ],
            [
                'title'          => 'Street Food Safari',
                'description'    => 'Explorez les meilleurs plats de rue de la ville avec nos guides experts. Une aventure culinaire inoubliable dans la médina.',
                'prix'           => 100,
                'date'           => now()->addDays(3),
                'categorie'      => 'Festivals',
                'capacite'       => 30,
                'lieu'           => 'Médina, Marrakech',
                'status'         => 'ouvert',
                'image'          => 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
                'organizer_name' => 'Taste Tours',
                'organizer_bio'  => 'Guides experts pour des aventures culinaires authentiques.',
                'ticket_types'   => [
                    ['name' => 'Billet Unique', 'price' => 100, 'description' => 'Inclut 5 dégustations et une boisson.'],
                ],
            ],
            [
                'title'          => 'Sommet Art & Tech',
                'description'    => 'Un sommet explorant l\'intersection de l\'art et de la technologie. Conférences, ateliers et expositions sur 2 jours.',
                'prix'           => 300,
                'date'           => now()->addDays(15),
                'categorie'      => 'Conférence',
                'capacite'       => 200,
                'lieu'           => 'Palais des Congrès, Marrakech',
                'status'         => 'ouvert',
                'image'          => 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
                'organizer_name' => 'TechArt Collective',
                'organizer_bio'  => 'Combler le fossé entre créativité et innovation technologique.',
                'ticket_types'   => [
                    ['name' => 'Early Bird',  'price' => 300, 'description' => 'Billets limités à tarif réduit.'],
                    ['name' => 'Pass Complet','price' => 500, 'description' => 'Accès à toutes les conférences et ateliers.'],
                ],
            ],
            [
                'title'          => 'Concert Jazz sous les Étoiles',
                'description'    => 'Une nuit magique de jazz en plein air avec les meilleurs musiciens du Maroc et d\'Europe. Ambiance feutrée et musique live.',
                'prix'           => 180,
                'date'           => now()->addDays(7),
                'categorie'      => 'Musique',
                'capacite'       => 300,
                'lieu'           => 'Jardins de l\'Agdal, Rabat',
                'status'         => 'ouvert',
                'image'          => 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?auto=format&fit=crop&w=800&q=80',
                'organizer_name' => 'Jazz Maroc',
                'organizer_bio'  => 'Promoteur de la scène jazz marocaine depuis 2010.',
                'ticket_types'   => [
                    ['name' => 'Pelouse',  'price' => 180, 'description' => 'Accès pelouse avec vue sur scène.'],
                    ['name' => 'Tribune',  'price' => 350, 'description' => 'Places assises en tribune.'],
                ],
            ],
            [
                'title'          => 'Marathon de Casablanca',
                'description'    => 'Participez au plus grand marathon du Maroc. Parcours de 42km à travers les plus beaux quartiers de Casablanca.',
                'prix'           => 200,
                'date'           => now()->addDays(20),
                'categorie'      => 'Sport',
                'capacite'       => 1000,
                'lieu'           => 'Corniche, Casablanca',
                'status'         => 'ouvert',
                'image'          => 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=800&q=80',
                'organizer_name' => 'Casa Sport Events',
                'organizer_bio'  => 'Organisation d\'événements sportifs de grande envergure au Maroc.',
                'ticket_types'   => [
                    ['name' => 'Marathon 42km', 'price' => 200, 'description' => 'Inclut dossard, t-shirt et médaille.'],
                    ['name' => 'Semi 21km',     'price' => 120, 'description' => 'Inclut dossard et t-shirt.'],
                    ['name' => '10km Fun Run',  'price' => 80,  'description' => 'Course décontractée pour tous.'],
                ],
            ],
            [
                'title'          => 'Exposition Photo : Lumières du Maroc',
                'description'    => 'Une exposition photographique célébrant la beauté des paysages et des visages du Maroc. 50 photographes, 200 œuvres.',
                'prix'           => 50,
                'date'           => now()->addDays(2),
                'categorie'      => 'Conférence',
                'capacite'       => 150,
                'lieu'           => 'Galerie Mohammed VI, Casablanca',
                'status'         => 'ouvert',
                'image'          => 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80',
                'organizer_name' => 'Maroc Photo Club',
                'organizer_bio'  => 'Association de photographes professionnels et amateurs.',
                'ticket_types'   => [
                    ['name' => 'Entrée Standard', 'price' => 50, 'description' => 'Accès libre à toute l\'exposition.'],
                ],
            ],
            [
                'title'          => 'Festival Gnaoua & Musiques du Monde',
                'description'    => 'Le festival le plus emblématique du Maroc. Fusion de musique gnaoua traditionnelle avec des artistes internationaux.',
                'prix'           => 0,
                'date'           => now()->addDays(25),
                'categorie'      => 'Festivals',
                'capacite'       => 5000,
                'lieu'           => 'Place Jemaa el-Fna, Essaouira',
                'status'         => 'ouvert',
                'image'          => 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=800&q=80',
                'organizer_name' => 'Association Gnaoua',
                'organizer_bio'  => 'Gardiens de la tradition gnaoua et promoteurs de la diversité musicale.',
                'ticket_types'   => [
                    ['name' => 'Entrée Libre', 'price' => 0,   'description' => 'Accès gratuit aux scènes extérieures.'],
                    ['name' => 'Pass Premium', 'price' => 300, 'description' => 'Accès aux concerts en salle et backstage.'],
                ],
            ],
            [
                'title'          => 'Hackathon IA & Innovation',
                'description'    => '48h pour créer des solutions innovantes basées sur l\'intelligence artificielle. Équipes de 3 à 5 personnes. Prix total : 100 000 DH.',
                'prix'           => 0,
                'date'           => now()->addDays(12),
                'categorie'      => 'Tech',
                'capacite'       => 200,
                'lieu'           => 'Technopark, Casablanca',
                'status'         => 'ouvert',
                'image'          => 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80',
                'organizer_name' => 'StartupMaroc',
                'organizer_bio'  => 'Écosystème d\'innovation et d\'entrepreneuriat au Maroc.',
                'ticket_types'   => [
                    ['name' => 'Inscription Équipe', 'price' => 0, 'description' => 'Gratuit. Repas et hébergement inclus.'],
                ],
            ],
            [
                'title'          => 'Yoga & Méditation au Lever du Soleil',
                'description'    => 'Commencez votre journée avec une session de yoga et méditation face à l\'océan. Tous niveaux bienvenus.',
                'prix'           => 80,
                'date'           => now()->addDays(1),
                'categorie'      => 'Workshop',
                'capacite'       => 25,
                'lieu'           => 'Plage d\'Ain Diab, Casablanca',
                'status'         => 'ouvert',
                'image'          => 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
                'organizer_name' => 'Zen Maroc',
                'organizer_bio'  => 'Centre de bien-être et de développement personnel.',
                'ticket_types'   => [
                    ['name' => 'Session Simple', 'price' => 80,  'description' => 'Tapis fourni.'],
                    ['name' => 'Pass Mensuel',   'price' => 500, 'description' => 'Accès illimité tout le mois.'],
                ],
            ],
        ];

        foreach ($events as $eventData) {
            Event::create($eventData);
        }

        $this->command->info('&#9989; ' . count($events) . ' événements créés avec succès !');
    }
}
