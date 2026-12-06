# Dental Queue Management System

## 1. Présentation du projet

**Dental Queue Management System** est une application web complète dédiée à la gestion de la file d'attente, des patients, des guichets d'accueil et des consultations au sein d'un cabinet dentaire.

L'application repose sur un frontend **React + Vite + Redux Toolkit** communiquant via **Axios** avec une API REST **Laravel + Laravel Sanctum** connectée à une base de données **MySQL**.

---

## 2. Objectifs principaux

- Organiser efficacement l'ordre de passage des patients au cabinet dentaire.
- Réduire le temps d'attente grâce au suivi en temps réel des tickets et des guichets.
- Faciliter le travail quotidien de la réception (enregistrement des patients, création de tickets, gestion des guichets).
- Permettre aux dentistes de suivre la file, appeler le patient suivant et enregistrer les consultations (diagnostic, traitement, notes).
- Permettre aux patients de créer un compte, prendre un ticket et consulter l'historique de leurs consultations.
- Fournir à l'administrateur une vue complète des statistiques, des utilisateurs, des services dentaires et des paramètres du cabinet.

---

## 3. Technologies utilisées

### Frontend (`frontend/`)
- **React 19** (`react`, `react-dom`)
- **Vite 8** (serveur de développement et build)
- **Redux Toolkit** & **React Redux** (gestion d'état partagé pour l'authentification et la file d'attente)
- **React Router DOM 7** (navigation et routes protégées par rôle)
- **Axios** (requêtes HTTP vers l'API Laravel avec jeton Bearer)
- **CSS3** (feuille de style dédiée dans `frontend/src/styles.css`)

### Backend (`backend/`)
- **PHP 8.2+** (exécuté localement avec PHP 8.3 via XAMPP)
- **Laravel 12** (API REST, validation, migrations, seeders)
- **Laravel Sanctum 4** (authentification par jetons API)

### Base de données et environnement
- **MySQL / MariaDB** (serveur fourni par XAMPP)
- **Git / GitHub**

---

## 4. Fonctionnalités existantes

### Rôles et permissions
- **Patient :** inscription (`POST /api/register`), connexion, prise de ticket en ligne, consultation du numéro en cours, suivi de sa file et historique personnel.
- **Réceptionniste :** recherche, ajout et modification de patients, création de tickets, ouverture/fermeture des guichets, appel du patient suivant, mise à jour du statut des tickets.
- **Dentiste :** visualisation de la file d'attente et des patients, appel du patient suivant, démarrage/clôture des consultations avec diagnostic, traitement et notes, signalement d'absence.
- **Administrateur :** gestion complète des utilisateurs et rôles, CRUD des services dentaires, CRUD des guichets, suppression de patients, configuration du cabinet et consultation des statistiques.

### Modules de l'application
- **Authentification :** connexion, inscription patient, déconnexion et vérification de session (`/login`, `/api/login`, `/api/register`, `/api/logout`, `/api/me`).
- **Tableau de bord (`/`) :** indicateurs du jour, état des guichets, patient actuellement appelé/en consultation, file d'attente (ou espace patient dédié).
- **File d'attente (`/queue`) :** génération automatique de tickets journaliers (ex. `D-001`), filtrage par statut (`waiting`, `called`, `in_consultation`, `completed`, `absent`, `cancelled`), appel du patient suivant.
- **Consultations du jour (`/consultations`) :** saisie du diagnostic, du traitement et des observations, transition de statut synchronisée avec la table `consultations`.
- **Patients (`/patients`) :** répertoire, recherche par nom ou téléphone, création, modification, suppression (admin) et fiche détaillée avec historique des passages.
- **Statistiques (`/statistics`) :** activité du jour, graphique sur 7 jours, répartition par service dentaire.
- **Administration (`/staff`, réservé à l'admin) :** gestion des utilisateurs, services dentaires, guichets et paramètres du cabinet.

---

## 5. Structure du projet

```text
dental-queue-app/
├── backend/
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── AuthController.php
│   │   │   │   ├── ConsultationController.php
│   │   │   │   ├── DashboardController.php
│   │   │   │   ├── GuichetController.php
│   │   │   │   ├── PatientController.php
│   │   │   │   ├── ServiceController.php
│   │   │   │   ├── SettingController.php
│   │   │   │   ├── TicketController.php
│   │   │   │   └── UserController.php
│   │   │   └── Middleware/RoleMiddleware.php
│   │   └── Models/
│   │       ├── ClinicSetting.php
│   │       ├── Consultation.php
│   │       ├── Guichet.php
│   │       ├── Patient.php
│   │       ├── Service.php
│   │       ├── Ticket.php
│   │       └── User.php
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/DatabaseSeeder.php
│   ├── routes/api.php
│   ├── .env.example
│   └── composer.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── layouts/DashboardLayout.jsx
│   │   ├── pages/
│   │   │   ├── ConsultationsPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── PatientFormPage.jsx
│   │   │   ├── PatientsPage.jsx
│   │   │   ├── QueuePage.jsx
│   │   │   ├── StaffPage.jsx
│   │   │   └── StatisticsPage.jsx
│   │   ├── services/api.js
│   │   ├── store/
│   │   │   ├── authSlice.js
│   │   │   ├── queueSlice.js
│   │   │   └── store.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── explication.md
└── README.md
```

---

## 6. Prérequis (Windows)

Avant de lancer le projet, assurez-vous de disposer des outils suivants :

1. **Node.js (v18+ recommandé) et npm** (`https://nodejs.org`)
2. **XAMPP** (installé localement dans `C:\xampp_new`), fournissant **PHP 8.2+** et **MySQL / MariaDB**
3. **Composer** (`https://getcomposer.org`) ou le fichier `composer.phar` (avec `php composer.phar`)
4. **Git** (`https://git-scm.com`)
5. **Invite de commandes Windows (CMD)**

---

## 7. Guide d'installation et de lancement manuel sur votre ordinateur (Windows CMD)

> Utilisez **l'Invite de commandes Windows (CMD)** (touche Windows → tapez `cmd` → Entrée) afin d'éviter les blocages de scripts PowerShell.

### Étape 1 : Démarrer XAMPP (MySQL et Apache)
1. Ouvrez `C:\xampp_new\xampp-control.exe`.
2. Cliquez sur **Start** en face de **MySQL** (port `3306`).
3. *(Optionnel)* Cliquez sur **Start** en face de **Apache** si vous voulez utiliser phpMyAdmin (`http://localhost/phpmyadmin`).

### Étape 2 : Ouvrir le dossier du projet dans CMD
- **Où exécuter :** Dans votre **1ère fenêtre CMD**.
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app
```
- **Résultat attendu :** L'invite affiche `C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app>`.

### Étape 3 : Vérifier / créer la base de données MySQL (`dental_queue`)
- **Où exécuter :** Dans la 1ère fenêtre CMD.
```cmd
C:\xampp_new\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS dental_queue CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```
- **Ce que fait la commande :** Crée la base `dental_queue` si elle n'existe pas encore.
- **Résultat attendu :** Aucune erreur affichée.

### Étape 4 : Configurer le backend Laravel (si non encore configuré)
- **Où exécuter :** Dans la 1ère fenêtre CMD, entrez dans `backend` :
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\backend
```
1. Installer les dépendances PHP (si `backend\vendor` n'existe pas) :
   ```cmd
   C:\xampp_new\php\php.exe ..\composer.phar install
   ```
2. Créer le fichier `.env` (si `backend\.env` n'existe pas encore) et générer la clé :
   ```cmd
   copy .env.example .env
   C:\xampp_new\php\php.exe artisan key:generate
   ```
3. Vérifier dans `backend\.env` que la connexion MySQL correspond à votre serveur local (`DB_CONNECTION=mysql`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_DATABASE=dental_queue`, `DB_USERNAME=root`, `DB_PASSWORD=` si aucun mot de passe sous XAMPP).
4. Exécuter les migrations (et les données initiales si la base est vide) :
   ```cmd
   C:\xampp_new\php\php.exe artisan migrate --seed
   ```

### Étape 5 : Démarrer le backend Laravel (CMD n°1)
- **Où exécuter :** Dans la **1ère fenêtre CMD** (`C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\backend`).
```cmd
C:\xampp_new\php\php.exe artisan serve --host=127.0.0.1 --port=8000
```
- **Résultat attendu :**
  `INFO  Server running on [http://127.0.0.1:8000].`
- Laissez cette fenêtre CMD ouverte.

### Étape 6 : Installer les dépendances et démarrer le frontend React (CMD n°2)
- **Où exécuter :** Ouvrez une **2ème fenêtre CMD** (laissez la 1ère ouverte).
1. Placez-vous dans le dossier `frontend` :
   ```cmd
   cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\frontend
   ```
2. Installez les dépendances JavaScript (si `frontend\node_modules` n'existe pas encore) :
   ```cmd
   npm install
   ```
3. Démarrez le serveur de développement Vite :
   ```cmd
   npm run dev -- --host 127.0.0.1 --port 5173
   ```
- **Résultat attendu :** Vite affiche `Local: http://127.0.0.1:5173/`.

### Étape 7 : URLs locales de l'application
- **Application Web (Frontend React) :** `http://127.0.0.1:5173`
- **API REST (Backend Laravel) :** `http://127.0.0.1:8000/api`
- **phpMyAdmin (si Apache est démarré) :** `http://localhost/phpmyadmin`

### Étape 8 : Arrêter et redémarrer l'application
- **Arrêter :** Dans chacune des deux fenêtres CMD, appuyez sur **`Ctrl + C`** (confirmez par `O` ou `Y` si demandé), puis arrêtez **MySQL** dans XAMPP Control Panel si besoin.
- **Redémarrer :**
  1. Démarrez **MySQL** dans XAMPP Control Panel (`C:\xampp_new\xampp-control.exe`).
  2. Dans CMD n°1 (`backend\`) : `C:\xampp_new\php\php.exe artisan serve --host=127.0.0.1 --port=8000`
  3. Dans CMD n°2 (`frontend\`) : `npm run dev -- --host 127.0.0.1 --port 5173`

---

## 8. Guide pour une autre personne qui clone le dépôt GitHub

Une autre personne souhaitant installer le projet sur son propre ordinateur Windows doit suivre ces étapes dans l'ordre :

### Prérequis à installer en premier
- **Git** (`https://git-scm.com`)
- **Node.js LTS** (`https://nodejs.org`)
- **XAMPP** (ou PHP 8.2+ et MySQL/MariaDB)
- **Composer** (`https://getcomposer.org`)

### Commandes pas à pas (Windows CMD)

1. **Cloner le dépôt GitHub :**
   ```cmd
   git clone https://github.com/shsalima/dental-queue-app.git
   cd dental-queue-app
   ```

2. **Démarrer MySQL et créer la base de données :**
   - Ouvrez **XAMPP Control Panel** et démarrez **MySQL**.
   - Créez une base de données nommée `dental_queue` via **phpMyAdmin** (`http://localhost/phpmyadmin`) ou avec la commande MySQL de votre installation XAMPP :
   ```cmd
   mysql -u root -e "CREATE DATABASE IF NOT EXISTS dental_queue CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
   ```

3. **Configurer le backend Laravel :**
   ```cmd
   cd backend
   composer install
   copy .env.example .env
   php artisan key:generate
   ```
   Ouvrez ensuite le fichier `backend\.env` créé localement (ce fichier n'est jamais versionné sur GitHub) et renseignez **vos propres paramètres MySQL** :
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=dental_queue
   DB_USERNAME=<votre_utilisateur_mysql>
   DB_PASSWORD=<votre_mot_de_passe_mysql>
   ```
   *(Sous XAMPP par défaut, l'utilisateur est généralement `root` avec un mot de passe vide.)*

4. **Exécuter les migrations (et les données de test initiales si souhaité) :**
   ```cmd
   php artisan migrate --seed
   ```
   *(Pour une base vide sans données de démonstration, exécutez uniquement `php artisan migrate`.)*

5. **Démarrer le serveur backend (CMD n°1, dans `backend\`) :**
   ```cmd
   php artisan serve --host=127.0.0.1 --port=8000
   ```

6. **Installer les dépendances frontend et démarrer Vite (dans une 2ème fenêtre CMD) :**
   ```cmd
   cd dental-queue-app\frontend
   npm install
   npm run dev -- --host 127.0.0.1 --port 5173
   ```
   *(Si votre API tourne sur une autre adresse que `http://127.0.0.1:8000/api`, définissez `VITE_API_URL` dans `frontend\.env` avant de lancer Vite.)*

7. **Ouvrir l'application dans le navigateur :**
   Rendez-vous sur `http://127.0.0.1:5173`. Vous pouvez créer un compte patient directement depuis l'onglet **Inscription patient** ou consulter `backend\database\seeders\DatabaseSeeder.php` si vous avez exécuté `--seed`.

---

## 9. Erreurs courantes et solutions

- **`npm` bloqué dans PowerShell (`PSSecurityException` / `npm.ps1`) :**
  Exécutez les commandes dans **CMD** (Invite de commandes), pas dans PowerShell, ou utilisez `npm.cmd`.
- **`php` ou `composer` n'est pas reconnu en tant que commande interne :**
  Utilisez le chemin complet vers PHP dans XAMPP (`C:\xampp_new\php\php.exe`) et utilisez `..\composer.phar` dans `backend\` si Composer n'est pas installé globalement.
- **`SQLSTATE[HY000] [1049] Unknown database 'dental_queue'` :**
  La base `dental_queue` n'a pas été créée dans MySQL. Créez-la dans phpMyAdmin ou via `mysql.exe` avant de lancer `artisan migrate`.
- **`SQLSTATE[HY000] [2002]` / impossible de se connecter à MySQL :**
  Vérifiez dans **XAMPP Control Panel** que le service **MySQL** est bien démarré sur le port `3306`.
- **`No application encryption key has been specified` :**
  Vérifiez que `backend\.env` existe et exécutez `php artisan key:generate` dans `backend\`.
- **Le frontend affiche une erreur réseau lors de la connexion :**
  Vérifiez que le backend Laravel est bien lancé sur `http://127.0.0.1:8000` (qui correspond à `API_BASE_URL` dans `frontend/src/services/api.js`).
- **Port `8000` ou `5173` déjà utilisé :**
  Fermez les anciens terminaux ayant lancé `artisan serve` ou `vite`, ou arrêtez les processus correspondants avant de relancer.
