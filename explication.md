# Documentation Complète — Dental Queue Management System

Ce document explique l'intégralité du projet **Dental Queue Management System** de manière claire et accessible : présentation, technologies, architecture Microservices, structure des dossiers, bases de données MySQL, installation complète sur Windows, lancement en 3 terminaux CMD, comptes de test, guide d'utilisation, commandes GitHub et dépannage.

---

## A. Présentation du projet

- **Nom du projet :** Dental Queue Management System (Gestion de file d'attente pour cabinet dentaire)
- **Objectif du système :** Digitaliser et fluidifier l'accueil, la prise de tickets, la gestion de la file d'attente et le suivi des consultations dans un cabinet dentaire.
- **Problématique :** Dans de nombreux cabinets dentaires, l'enregistrement des arrivées sur papier ou dans des tableaux dispersés entraîne des oublis, un manque de visibilité sur le temps d'attente, des erreurs de coordination entre la réception et les dentistes, et une difficulté à retrouver l'historique des passages d'un patient.
- **Solution proposée :** Une application web modulaire composée d'un frontend ReactJS et de deux microservices Laravel indépendants (`Clinic Service` et `Queue Service`) reliés à deux bases MySQL distinctes. Chaque acteur (Patient, Réceptionniste, Dentiste, Administrateur) dispose d'un espace adapté à ses autorisations.
- **Fonctionnalités principales :**
  - Authentification sécurisée par jetons (Laravel Sanctum) et inscription en ligne pour les patients.
  - Gestion complète des utilisateurs et des 4 rôles (`admin`, `receptionist`, `dentist`, `patient`).
  - Gestion des patients (ajout, modification, suppression par l'administrateur, recherche par nom/téléphone, fiche détaillée et historique).
  - Gestion des services dentaires (nom, durée estimée, tarif, statut actif/inactif).
  - Gestion des guichets d'accueil (ouverture/fermeture, code guichet, réceptionniste assigné).
  - Génération automatique de tickets numérotés par jour (ex. `D-001`, `D-002`).
  - Gestion de la file d'attente (appel du patient suivant, changement de statut : *En attente*, *Appelé*, *En consultation*, *Terminé*, *Absent*, *Annulé*).
  - Gestion des consultations (diagnostic, traitement, observations médicales).
  - Tableau de bord temps réel et statistiques (passages du jour, graphique sur 7 jours, répartition par service dentaire).

---

## B. Technologies utilisées

- **React JS (v19) :** Bibliothèque JavaScript permettant de construire une interface utilisateur réactive sous forme de composants et de pages.
- **Redux Toolkit :** Outil officiel de gestion d'état global dans React ; utilisé ici pour partager l'état de connexion (`authSlice`) et l'état de la file d'attente (`queueSlice`) entre toutes les pages.
- **JavaScript (ES6+) :** Langage de programmation utilisé côté frontend avec Vite.
- **CSS3 :** Feuille de style pure (`frontend/src/styles.css`) assurant une présentation sobre, lisible et responsive sans framework CSS externe.
- **Laravel (v12) :** Framework PHP moderne utilisé pour créer les deux API REST (`clinic-service` et `queue-service`), la validation des données, les migrations et l'accès MySQL via Eloquent.
- **PHP (v8.2+ / v8.3 sous XAMPP) :** Langage serveur exécutant les deux microservices Laravel.
- **MySQL / MariaDB :** Système de gestion de base de données relationnelle stockant de façon permanente toutes les données de l'application dans `dental_clinic_db` et `dental_queue_db`.
- **Axios :** Client HTTP JavaScript utilisé par React pour envoyer les requêtes REST (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) avec le jeton `Bearer`.
- **Laravel Sanctum (v4) :** Package Laravel gérant l'authentification par jetons API (`personal_access_tokens`) dans `Clinic Service`.

---

## C. Architecture Microservices

L'architecture repose sur **3 blocs principaux** :

```text
                        ┌────────────────────────────────────┐
                        │     Frontend React + Vite (5173)   │
                        │    Redux Toolkit + Axios + CSS3    │
                        └─────────┬───────────────┬──────────┘
                                  │               │
             clinicApi (8001/api) │               │ queueApi (8002/api)
                                  ▼               ▼
        ┌─────────────────────────────┐       ┌─────────────────────────────┐
        │   1. Clinic Service (8001)  │◄──────│    2. Queue Service (8002)  │
        │   Laravel 12 + Sanctum      │ HTTP  │         Laravel 12          │
        └──────────────┬──────────────┘       └──────────────┬──────────────┘
                       │                                     │
                       ▼                                     ▼
        ┌─────────────────────────────┐       ┌─────────────────────────────┐
        │   MySQL: dental_clinic_db   │       │    MySQL: dental_queue_db   │
        │ users, patients, services,  │       │   tickets, consultations    │
        │ guichets, clinic_settings   │       │                             │
        └─────────────────────────────┘       └─────────────────────────────┘
```

### 1. Clinic Service (`clinic-service/`)
- **Port :** `8001` (`http://127.0.0.1:8001`)
- **Base de données :** `dental_clinic_db`
- **Responsabilités :**
  - **Authentification :** connexion (`/api/login`), inscription patient (`/api/register`), profil courant (`/api/me`), déconnexion (`/api/logout`).
  - **Utilisateurs et rôles :** gestion des comptes `admin`, `receptionist`, `dentist`, `patient` (`/api/users`).
  - **Patients :** répertoire, recherche, création, modification, suppression (`/api/patients`).
  - **Services dentaires :** catalogue des actes dentaires (`/api/services`).
  - **Guichets :** comptoirs d'accueil et état ouvert/fermé (`/api/guichets`).
  - **Paramètres du cabinet :** nom, adresse, téléphone, horaires, préfixe des tickets (`/api/settings`).

### 2. Queue Service (`queue-service/`)
- **Port :** `8002` (`http://127.0.0.1:8002`)
- **Base de données :** `dental_queue_db`
- **Responsabilités :**
  - **Tickets :** création de tickets journaliers uniques (`/api/tickets`), appel du patient suivant (`/api/tickets/call-next`), changement de statut (`/api/tickets/{ticket}/status`).
  - **Gestion de la file d'attente :** filtrage par statut ou patient, ordre de passage du jour.
  - **Consultations :** création automatique lors du passage *En consultation*, saisie du diagnostic, traitement et observations (`/api/consultations`, `/api/consultations/today`).
  - **Tableau de bord :** résumé temps réel (`/api/dashboard`) adapté au rôle (vue globale pour le personnel, suivi personnel sécurisé pour le patient).
  - **Statistiques :** activité du jour, historique sur 7 jours et répartition par service dentaire (`/api/statistics`).

### 3. Frontend (`frontend/`)
- **Port :** `5173` (`http://127.0.0.1:5173`)
- **Technologies :** React JS, Redux Toolkit, React Router, Axios, CSS3.
- **Communication avec les 2 microservices :** Dans `frontend/src/services/api.js`, deux instances Axios sont configurées :
  - `clinicApi` pointe vers `http://127.0.0.1:8001/api`.
  - `queueApi` pointe vers `http://127.0.0.1:8002/api`.
  - Les deux clients ajoutent automatiquement l'en-tête `Authorization: Bearer <token>`.

### Communication HTTP et authentification entre les microservices
1. L'utilisateur se connecte via `clinicApi` (`POST http://127.0.0.1:8001/api/login`). `Clinic Service` vérifie le mot de passe et renvoie un jeton Laravel Sanctum.
2. Lorsque le frontend appelle `Queue Service` (`http://127.0.0.1:8002/api/...`), il envoie ce même jeton dans l'en-tête `Authorization: Bearer ...`.
3. Le middleware `ClinicAuthMiddleware` de `Queue Service` appelle `GET http://127.0.0.1:8001/api/me` avec le jeton pour authentifier l'utilisateur et vérifier son rôle (`admin`, `receptionist`, `dentist`, `patient`).
4. Pour afficher les noms des patients, dentistes, services et guichets dans les réponses de file d'attente, `Queue Service` interroge `GET http://127.0.0.1:8001/api/clinic-context` par requête HTTP simple et hydrate les tickets et consultations.

---

## D. Structure du projet

```text
dental-queue-app/
├── clinic-service/
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── AuthController.php        # Login, Register patient, Logout, Me
│   │   │   │   ├── UserController.php        # CRUD utilisateurs et rôles
│   │   │   │   ├── PatientController.php     # CRUD et recherche patients
│   │   │   │   ├── ServiceController.php     # CRUD services dentaires
│   │   │   │   ├── GuichetController.php     # CRUD et ouverture/fermeture guichets
│   │   │   │   └── SettingController.php     # Paramètres cabinet + /clinic-context
│   │   │   └── Middleware/RoleMiddleware.php # Contrôle d'accès par rôle
│   │   └── Models/                           # User, Patient, Service, Guichet, ClinicSetting
│   ├── bootstrap/app.php                     # Enregistrement alias middleware 'role'
│   ├── database/
│   │   ├── migrations/                       # Tables de dental_clinic_db
│   │   └── seeders/DatabaseSeeder.php        # Données de test Clinic Service
│   ├── routes/api.php                        # Routes REST du Clinic Service
│   ├── .env.example                          # Modèle de configuration locale
│   └── composer.json
│
├── queue-service/
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── Controller.php            # Helpers HTTP vers Clinic Service + hydratation
│   │   │   │   ├── TicketController.php      # Tickets, call-next, changement de statut
│   │   │   │   ├── ConsultationController.php# CRUD consultations
│   │   │   │   └── DashboardController.php   # Tableau de bord et statistiques
│   │   │   └── Middleware/ClinicAuthMiddleware.php # Auth + rôles via Clinic Service
│   │   └── Models/                           # Ticket, Consultation
│   ├── bootstrap/app.php                     # Enregistrement alias middleware 'clinic.auth'
│   ├── database/
│   │   ├── migrations/                       # Tables de dental_queue_db
│   │   └── seeders/DatabaseSeeder.php        # Données de test Queue Service
│   ├── routes/api.php                        # Routes REST du Queue Service
│   ├── .env.example                          # Modèle de configuration locale
│   └── composer.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProtectedRoute.jsx            # Garde d'accès par token et rôle
│   │   │   ├── StatCard.jsx                  # Carte d'indicateur chiffré
│   │   │   └── StatusBadge.jsx               # Badge coloré des statuts de ticket
│   │   ├── layouts/DashboardLayout.jsx       # Barre latérale et barre supérieure
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx                 # Connexion et inscription patient
│   │   │   ├── DashboardPage.jsx             # Tableau de bord (personnel ou patient)
│   │   │   ├── QueuePage.jsx                 # File d'attente et création de tickets
│   │   │   ├── ConsultationsPage.jsx         # Consultations du jour / historiques patient
│   │   │   ├── PatientsPage.jsx              # Liste et recherche de patients
│   │   │   ├── PatientFormPage.jsx           # Ajout, modification et fiche détaillée
│   │   │   ├── StatisticsPage.jsx            # Graphique 7 jours et bilans
│   │   │   └── StaffPage.jsx                 # Onglets Admin (utilisateurs, services, guichets, paramètres)
│   │   ├── services/api.js                   # Clients Axios clinicApi et queueApi
│   │   ├── store/
│   │   │   ├── store.js                      # Configuration du store Redux Toolkit
│   │   │   ├── authSlice.js                  # État d'authentification
│   │   │   └── queueSlice.js                 # État partagé de la file d'attente
│   │   ├── App.jsx                           # Définition des routes React Router
│   │   ├── main.jsx                          # Point d'entrée React + Redux + Router
│   │   └── styles.css                        # Design CSS3 épuré
│   ├── index.html
│   └── package.json
│
├── composer.phar                             # Exécutable Composer local
├── .gitignore                                # Exclut les .env et fichiers locaux
├── README.md
└── explication.md
```

---

## E. Base de données

### Pourquoi utiliser deux bases MySQL séparées ?
Dans une architecture microservices, chaque service possède sa **propre base de données** afin d'être autonome et faiblement couplé :
- `dental_clinic_db` appartient exclusivement à `Clinic Service`.
- `dental_queue_db` appartient exclusivement à `Queue Service`.
Ainsi, aucune table de `dental_queue_db` ne pose de clé étrangère SQL vers `dental_clinic_db` : les identifiants (`patient_id`, `dentist_id`, `service_id`, `guichet_id`) sont stockés en tant qu'entiers non signés (`BIGINT UNSIGNED`) et résolus via l'API HTTP.

### 1. Base de données `dental_clinic_db` (`clinic-service`)
- **`users`** : `id` (PK), `name`, `email` (unique), `password` (hashé), `role` (`admin`, `receptionist`, `dentist`, `patient`), `is_active` (booléen), `remember_token`, `created_at`, `updated_at`.
- **`patients`** : `id` (PK), `user_id` (FK nullable → `users.id`, `ON DELETE SET NULL`), `full_name` (index), `phone` (index), `date_of_birth` (nullable), `gender` (`M`, `F`, `autre`, nullable), `notes` (nullable), `created_at`, `updated_at`.
- **`services`** : `id` (PK), `name`, `description` (nullable), `duration_minutes` (défaut `30`), `price` (`decimal(8,2)`), `is_active` (booléen), `created_at`, `updated_at`.
- **`guichets`** : `id` (PK), `name`, `code` (unique), `receptionist_id` (FK nullable → `users.id`, `ON DELETE SET NULL`), `is_open` (booléen), `created_at`, `updated_at`.
- **`clinic_settings`** : `id` (PK), `clinic_name`, `phone`, `address`, `opening_hours`, `ticket_prefix`, `created_at`, `updated_at`.
- **`personal_access_tokens`** (Sanctum) + tables système Laravel (`migrations`, `cache`, `jobs`, `sessions`).

### 2. Base de données `dental_queue_db` (`queue-service`)
- **`tickets`** : `id` (PK), `patient_id` (index), `dentist_id` (index, nullable), `created_by` (nullable), `service_id` (index, nullable), `guichet_id` (index, nullable), `ticket_number`, `queue_date`, `status` (`waiting`, `called`, `in_consultation`, `completed`, `absent`, `cancelled`), `reason`, `consultation_notes`, `called_at`, `started_at`, `completed_at`, `created_at`, `updated_at`. Index unique sur `(queue_date, ticket_number)`.
- **`consultations`** : `id` (PK), `ticket_id` (FK unique → `tickets.id`, `ON DELETE CASCADE`), `patient_id` (index), `dentist_id` (index, nullable), `service_id` (nullable), `diagnosis`, `treatment`, `notes`, `status` (`in_progress`, `completed`, `cancelled`), `started_at`, `ended_at`, `created_at`, `updated_at`.
- Tables système Laravel (`migrations`, `cache`, `jobs`).

### Comment fonctionnent les migrations ?
Les fichiers PHP dans `database/migrations/` décrivent la structure des tables avec `Schema::create(...)` et `Schema::table(...)`. La commande `php artisan migrate` exécute ces fichiers dans l'ordre chronologique et enregistre dans la table `migrations` ceux qui ont déjà été appliqués.

---

## F. Installation complète sur Windows (pour un nouveau poste après clonage)

Voici toutes les étapes depuis le début pour un étudiant qui vient de cloner le dépôt sur Windows avec **CMD**.

### 1. Installer XAMPP (dans `C:\xampp_new` ou `C:\xampp`)
- Téléchargez XAMPP (`https://www.apachefriends.org`) avec PHP 8.2+.
- Lors de l'installation, cochez **Apache**, **MySQL**, **PHP** et **phpMyAdmin**.

### 2. Démarrer MySQL dans XAMPP
1. Ouvrez le panneau de contrôle XAMPP (`C:\xampp_new\xampp-control.exe`).
2. Cliquez sur **Start** à côté de **MySQL** (port `3306`).
3. *(Optionnel)* Cliquez sur **Start** à côté d'**Apache** pour utiliser phpMyAdmin.

### 3. Installer Node.js (v18+)
- Téléchargez la version LTS depuis `https://nodejs.org` et suivez l'assistant d'installation (il installe `node` et `npm`).

### 4. Installer Composer (ou utiliser `composer.phar`)
- Téléchargez Composer depuis `https://getcomposer.org/download/` (`Composer-Setup.exe`) et indiquez le chemin de `php.exe` (ex. `C:\xampp_new\php\php.exe`).
- Si Composer n'est pas installé globalement, le fichier `composer.phar` déjà présent à la racine du dépôt permet d'exécuter `C:\xampp_new\php\php.exe ..\composer.phar install`.

### 5. Vérifier PHP, Node, npm et MySQL dans CMD
Ouvrez **Invite de commandes (CMD)** et tapez :
```cmd
node -v && npm -v && C:\xampp_new\php\php.exe -v && C:\xampp_new\mysql\bin\mysql.exe --version
```

### 6. Cloner le projet (si pas encore fait)
```cmd
git clone https://github.com/shsalima/dental-queue-app.git
cd dental-queue-app
```

### 7. Configurer les deux bases MySQL (voir détails en section G)
```cmd
C:\xampp_new\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS dental_clinic_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; CREATE DATABASE IF NOT EXISTS dental_queue_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### 8. Configurer et installer `Clinic Service` (`clinic-service\`)
```cmd
cd clinic-service
C:\xampp_new\php\php.exe ..\composer.phar install
copy .env.example .env
C:\xampp_new\php\php.exe artisan key:generate
```
Ouvrez `clinic-service\.env` et vérifiez les lignes suivantes :
```env
APP_NAME="Clinic Service"
APP_URL=http://127.0.0.1:8001

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=dental_clinic_db
DB_USERNAME=root
DB_PASSWORD=
```
Lancez les migrations et le seeder :
```cmd
C:\xampp_new\php\php.exe artisan migrate --seed
```

### 9. Configurer et installer `Queue Service` (`queue-service\`)
```cmd
cd ..\queue-service
C:\xampp_new\php\php.exe ..\composer.phar install
copy .env.example .env
C:\xampp_new\php\php.exe artisan key:generate
```
Ouvrez `queue-service\.env` et vérifiez les lignes suivantes :
```env
APP_NAME="Queue Service"
APP_URL=http://127.0.0.1:8002

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=dental_queue_db
DB_USERNAME=root
DB_PASSWORD=

CLINIC_SERVICE_URL=http://127.0.0.1:8001
```
Lancez les migrations et le seeder :
```cmd
C:\xampp_new\php\php.exe artisan migrate --seed
```

### 10. Configurer et installer le `Frontend` (`frontend\`)
```cmd
cd ..\frontend
npm install
```
*(Si l'un des microservices utilise un autre port, vous pouvez créer `frontend\.env` avec `VITE_CLINIC_API_URL` et `VITE_QUEUE_API_URL`. Par défaut, `frontend/src/services/api.js` utilise `http://127.0.0.1:8001/api` et `http://127.0.0.1:8002/api`.)*

---

## G. Création et configuration des bases de données

### Commandes MySQL exactes
```cmd
C:\xampp_new\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS dental_clinic_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
C:\xampp_new\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS dental_queue_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### Exécuter les migrations de chaque microservice
- Pour **Clinic Service** :
  ```cmd
  cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\clinic-service
  C:\xampp_new\php\php.exe artisan migrate --seed
  ```
- Pour **Queue Service** :
  ```cmd
  cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\queue-service
  C:\xampp_new\php\php.exe artisan migrate --seed
  ```

### Vérifier que les tables ont été créées correctement
```cmd
C:\xampp_new\mysql\bin\mysql.exe -u root -e "SHOW TABLES FROM dental_clinic_db; SHOW TABLES FROM dental_queue_db;"
```
- `dental_clinic_db` doit contenir notamment : `users`, `patients`, `services`, `guichets`, `clinic_settings`, `personal_access_tokens`, `migrations`.
- `dental_queue_db` doit contenir notamment : `tickets`, `consultations`, `migrations`.

---

## H. Lancement du projet (3 fenêtres CMD séparées)

Assurez-vous d'abord que **MySQL** est démarré dans `C:\xampp_new\xampp-control.exe`.

### CMD 1 — Clinic Service (Port `8001`)
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\clinic-service
C:\xampp_new\php\php.exe artisan serve --host=127.0.0.1 --port=8001
```
Résultat attendu : `INFO  Server running on [http://127.0.0.1:8001].`

### CMD 2 — Queue Service (Port `8002`)
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\queue-service
C:\xampp_new\php\php.exe artisan serve --host=127.0.0.1 --port=8002
```
Résultat attendu : `INFO  Server running on [http://127.0.0.1:8002].`

### CMD 3 — Frontend React (Port `5173`)
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\frontend
npm run dev -- --host 127.0.0.1 --port 5173
```
Résultat attendu : `Local: http://127.0.0.1:5173/`

Ouvrez ensuite **`http://127.0.0.1:5173`** dans votre navigateur.

---

## I. Comptes de connexion (vérifiés dans `DatabaseSeeder.php` et `dental_clinic_db.users`)

| Rôle | Nom | Email | Mot de passe |
| :--- | :--- | :--- | :--- |
| **Administrateur** (`admin`) | Nadia Mansouri | `admin@clinique.fr` | `password123` |
| **Réceptionniste** (`receptionist`) | Sophie Laurent | `accueil@clinique.fr` | `password123` |
| **Dentiste** (`dentist`) | Dr. Karim Benali | `dentiste@clinique.fr` | `password123` |
| **Dentiste** (`dentist`) | Dr. Claire Moreau | `dr.moreau@clinique.fr` | `password123` |
| **Patient** (`patient`) | Youssef El Amrani | `patient@clinique.fr` | `password123` |

*(Si votre base est vide sans `--seed`, vous pouvez soit créer un compte patient depuis l'onglet **Inscription patient** de la page `/login`, soit lancer `php artisan migrate --seed` dans `clinic-service` et `queue-service`.)*

---

## J. Fonctionnement de l'application

1. **Connexion (Login) :** Sur `/login`, saisissez l'email et le mot de passe d'un compte. Le jeton Sanctum est renvoyé par `Clinic Service`.
2. **Inscription (Register) :** Sur `/login`, cliquez sur l'onglet **Inscription patient**, renseignez votre nom, téléphone, email et mot de passe. Un compte `patient` et une fiche dans `patients` sont créés dans MySQL.
3. **Tableau de bord (Dashboard `/`) :**
   - Pour le **personnel** : affiche le nombre de patients du jour, en attente, en consultation, terminés, la barre d'état des guichets, le patient actuel et la liste d'attente.
   - Pour le **patient** : affiche son ticket du jour, le numéro actuellement appelé, le nombre de personnes devant lui et un formulaire pour prendre un ticket.
4. **Gestion des patients (`/patients`, `/patients/new`, `/patients/:id`, `/patients/:id/edit`) :** Recherche par nom ou téléphone, ajout et modification (Admin/Réceptionniste), suppression (Admin), consultation des détails et de l'historique des tickets.
5. **Gestion des services (`/staff` → onglet *Services dentaires*) :** Réservée à l'administrateur pour ajouter, modifier, activer/désactiver ou supprimer des actes dentaires.
6. **Gestion des guichets (`/` et `/staff` → onglet *Guichets*) :** L'administrateur crée/modifie/supprime les guichets ; la réceptionniste et l'administrateur peuvent les ouvrir ou les fermer depuis le tableau de bord.
7. **Création de ticket (`/queue`) :** Sélectionnez le patient (automatique si connecté en tant que patient), le service dentaire, éventuellement un guichet/dentiste et le motif. Le système génère un numéro unique pour la journée (`D-001`, `D-002`, ...).
8. **Gestion de la file d'attente (`/queue`) :** Filtrage des tickets du jour par statut et modification directe du statut via la liste déroulante.
9. **Appeler le patient suivant :** Le bouton **Appeler le patient suivant** (sur `/` ou `/queue` ou `/consultations`) sélectionne le plus ancien ticket en statut *En attente* et le passe au statut *Appelé*.
10. **Consultations (`/consultations`) :** Le dentiste ou l'administrateur saisit le diagnostic et le traitement/notes, démarre la consultation (*En consultation*), la termine (*Terminé*) ou marque le patient absent (*Absent*). Les données sont enregistrées dans `tickets` et `consultations`.
11. **Statistiques (`/statistics`) :** Affiche les indicateurs du jour, le graphique en barres des 7 derniers jours, le tableau journalier et la répartition par service dentaire.
12. **Déconnexion (Logout) :** Cliquez sur **Déconnexion** dans la barre latérale : le jeton est révoqué côté `Clinic Service` et vous êtes redirigé vers `/login`.

---

## K. Commandes GitHub (Windows CMD)

- **Cloner le dépôt :**
  ```cmd
  git clone https://github.com/shsalima/dental-queue-app.git
  cd dental-queue-app
  ```
- **Créer une branche :**
  ```cmd
  git checkout -b nom-de-la-branche
  ```
- **Récupérer les dernières modifications :**
  ```cmd
  git pull origin main
  ```
- **Enregistrer (commit) des modifications :**
  ```cmd
  git status
  git add <fichiers_modifies>
  git commit -m "Message court et clair"
  ```
- **Envoyer (push) vers GitHub :**
  ```cmd
  git push -u origin nom-de-la-branche
  ```
- **Fusionner (merge) une branche dans `main` :**
  ```cmd
  git checkout main
  git pull origin main
  git merge nom-de-la-branche
  git push origin main
  ```

---

## L. Dépannage (Erreurs courantes et solutions)

- **`php` n'est pas reconnu :** Utilisez le chemin complet `C:\xampp_new\php\php.exe` (ou ajoutez `C:\xampp_new\php` au `PATH` Windows).
- **`composer` n'est pas reconnu :** Exécutez `C:\xampp_new\php\php.exe ..\composer.phar install` depuis `clinic-service\` ou `queue-service\`, ou installez Composer globalement.
- **Erreurs de connexion MySQL (`SQLSTATE[HY000] [2002]` ou `[1049]`) :** Vérifiez que **MySQL** est démarré dans `C:\xampp_new\xampp-control.exe` sur le port `3306` et que les deux bases `dental_clinic_db` et `dental_queue_db` existent.
- **Port déjà utilisé (`8001`, `8002` ou `5173`) :** Un serveur tourne déjà sur ce port ; fermez l'ancienne fenêtre CMD ou arrêtez-le avec `Ctrl + C`.
- **Processus Vite déjà actif (`Found another Vite dev process`) :** Un serveur Vite est déjà ouvert sur `5173`. Utilisez-le directement ou fermez l'ancien terminal avant de relancer.
- **Erreurs de migration Laravel :** Vérifiez les variables `DB_*` dans `clinic-service\.env` et `queue-service\.env`. En cas de table déjà existante sur une base de test vide, exécutez `php artisan migrate:fresh --seed`.
- **Dépendances manquantes (`vendor` ou `node_modules`) :** Exécutez `composer install` (ou `php ..\composer.phar install`) dans chaque microservice Laravel, et `npm install` dans `frontend\`.
- **Erreurs de connexion API (erreur réseau ou 503) :** Vérifiez que les **deux** services (`8001` et `8002`) sont bien démarrés et que `CLINIC_SERVICE_URL=http://127.0.0.1:8001` figure dans `queue-service\.env`.
- **Erreurs d'authentification (401 / 403) :** Vérifiez vos identifiants dans la table `users` de `dental_clinic_db`, vérifiez que le compte a `is_active = 1` et que le rôle correspond à la page demandée. En cas de jeton expiré, déconnectez-vous puis reconnectez-vous.
