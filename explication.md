# Guide complet : Créer et lancer l'application de gestion de file d'attente d'un cabinet dentaire (Windows CMD)

Ce guide explique **étape par étape**, avec des **commandes Windows CMD** (Invite de commandes), comment créer, configurer et lancer ce projet depuis zéro.

---

## 1. Prérequis et logiciels à installer

Avant de commencer, installez les logiciels suivants sur Windows :

1. **Node.js (version 18 ou plus récente)**
   - Téléchargez la version LTS depuis : `https://nodejs.org`
   - Node.js installe automatiquement **npm** (le gestionnaire de paquets JavaScript).
2. **XAMPP (pour PHP 8.2+ et MySQL / MariaDB)**
   - Téléchargez XAMPP depuis : `https://www.apachefriends.org`
   - Lors de l'installation, gardez **PHP** et **MySQL** cochés.
   - Par défaut, PHP se trouve dans `C:\xampp\php\php.exe` et MySQL dans `C:\xampp\mysql\bin\mysql.exe`.
3. **Composer (gestionnaire de paquets PHP)**
   - Téléchargez Composer-Setup.exe depuis : `https://getcomposer.org`
   - Pendant l'installation, sélectionnez `C:\xampp\php\php.exe` si demandé.
   - *(Alternative sans installation globale : télécharger `composer.phar` dans le dossier du projet et l'exécuter avec `php composer.phar`.)*

### Vérifier que tout est bien installé

- **Où exécuter :** Ouvrez **Invite de commandes (CMD)** (touche Windows, tapez `cmd`, puis Entrée), n'importe où.
- **Commande exacte :**
```cmd
node -v && npm -v && C:\xampp\php\php.exe -v && composer -V
```
- **Ce que fait la commande :** Affiche les versions de Node.js, npm, PHP et Composer pour vérifier qu'ils fonctionnent.
- **Résultat attendu :** Chaque outil affiche son numéro de version sans message d'erreur.

---

## 2. Créer le dossier principal du projet

- **Où exécuter :** Dans CMD, placez-vous à l'emplacement où vous souhaitez créer vos projets (par exemple `C:\Users\Amilas\.gemini\antigravity\scratch`).
- **Commande exacte :**
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch
mkdir dental-queue-app
cd dental-queue-app
```
- **Ce que fait la commande :** Se déplace dans le dossier parent, crée le dossier `dental-queue-app`, puis entre dedans.
- **Résultat attendu :** L'invite CMD affiche maintenant `C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app>`.

---

## 3. Créer le Frontend ReactJS avec Vite

- **Où exécuter :** Dans `C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app`.
- **Commande exacte :**
```cmd
npm create vite@latest frontend -- --template react
```
- **Ce que fait la commande :** Crée un nouveau projet ReactJS configuré avec Vite dans un sous-dossier nommé `frontend`.
- **Résultat attendu :** Vite crée le dossier `frontend` et affiche `Done. Now run: cd frontend, npm install, npm run dev`.

---

## 4. Installer les dépendances du Frontend

- **Où exécuter :** Dans le dossier racine `dental-queue-app`.
- **Commande exacte :**
```cmd
cd frontend
npm install
npm install react-router-dom @reduxjs/toolkit react-redux axios
```
- **Ce que fait la commande :**
  1. `cd frontend` entre dans le dossier frontend.
  2. `npm install` installe React et Vite.
  3. `npm install react-router-dom @reduxjs/toolkit react-redux axios` installe uniquement les 4 bibliothèques nécessaires :
     - `react-router-dom` : navigation entre les pages.
     - `@reduxjs/toolkit` et `react-redux` : gestion de l'état partagé (authentification et file d'attente).
     - `axios` : appels HTTP vers l'API Laravel.
- **Résultat attendu :** Le dossier `node_modules` est créé et `package.json` liste ces dépendances sans erreur.

---

## 5. Organisation des dossiers du Frontend

- **Où exécuter :** Dans `C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\frontend`.
- **Commande exacte :**
```cmd
mkdir src\components src\layouts src\pages src\services src\store
```
- **Ce que fait la commande :** Crée les sous-dossiers utilisés par l'application React dans `frontend\src\`.
- **Résultat attendu :** La structure réelle de `frontend\src\` est la suivante :
  - `src\components\` : `ProtectedRoute.jsx`, `StatCard.jsx`, `StatusBadge.jsx`
  - `src\layouts\` : `DashboardLayout.jsx`
  - `src\pages\` : `LoginPage.jsx`, `DashboardPage.jsx`, `PatientsPage.jsx`, `PatientFormPage.jsx`, `QueuePage.jsx`, `ConsultationsPage.jsx`, `StatisticsPage.jsx`, `StaffPage.jsx`
  - `src\services\` : `api.js`
  - `src\store\` : `store.js`, `authSlice.js`, `queueSlice.js`
  - `src\App.jsx`, `src\main.jsx`, `src\styles.css`

---

## 6. Configuration de React Router, Redux Toolkit et Axios

### 6.1. Connecter React à Laravel avec Axios (`src\services\api.js`)
- L'instance Axios utilise l'URL de base `http://127.0.0.1:8000/api` (ou `VITE_API_URL`).
- Un intercepteur ajoute automatiquement `Authorization: Bearer <token>` (lu depuis `localStorage`) à chaque requête.
- Un intercepteur de réponse déconnecte l'utilisateur automatiquement si l'API renvoie `401` (session expirée).

### 6.2. Configurer Redux Toolkit (`src\store\`)
- `authSlice.js` : gère `token`, `user`, `loginUser`, `fetchMe` et `logoutUser`.
- `queueSlice.js` : gère l'état partagé de la file d'attente du jour (`fetchDashboard`, `callNextPatient`, `updateTicketStatus`).
- `store.js` : assemble les deux slices (`auth` et `queue`).

### 6.3. Configurer React Router (`src\main.jsx` et `src\App.jsx`)
- `main.jsx` enveloppe `<App />` dans `<Provider store={store}>` et `<BrowserRouter>`.
- `App.jsx` définit les routes protégées par `<ProtectedRoute>` :
  - `/login` : `LoginPage`
  - `/` : `DashboardPage` (dans `DashboardLayout`)
  - `/queue` : `QueuePage`
  - `/consultations` : `ConsultationsPage`
  - `/patients`, `/patients/new`, `/patients/:id`, `/patients/:id/edit` : `PatientsPage` et `PatientFormPage`
  - `/statistics` : `StatisticsPage`
  - `/staff` : `StaffPage` (réservée au rôle `admin`)

---

## 7. Préparer le Backend Laravel

Revenez d'abord à la racine du projet `dental-queue-app`.

- **Où exécuter :** Dans `C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\frontend`.
- **Commande exacte :**
```cmd
cd ..
composer create-project laravel/laravel backend --no-interaction
```
- **Ce que fait la commande :** Revient dans `dental-queue-app` et crée le projet Laravel dans le sous-dossier `backend`.
- **Résultat attendu :** Le dossier `backend` est créé avec le message `Application key set successfully.` à la fin.

### Installer Laravel Sanctum (authentification API par jeton)

- **Où exécuter :** Dans `C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app`.
- **Commande exacte :**
```cmd
cd backend
composer require laravel/sanctum --no-interaction
C:\xampp\php\php.exe artisan install:api --no-interaction
C:\xampp\php\php.exe artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider" --force
```
- **Ce que fait la commande :**
  1. Entre dans `backend`.
  2. Installe `laravel/sanctum`.
  3. Active `routes\api.php`.
  4. Publie la configuration et la migration `personal_access_tokens` de Sanctum.
- **Résultat attendu :** Le fichier `routes\api.php` et `config\sanctum.php` sont créés.

---

## 8. Configurer MySQL et créer la base de données

### 8.1. Démarrer MySQL dans XAMPP
1. Ouvrez **XAMPP Control Panel**.
2. Cliquez sur **Start** en face de **MySQL** (le voyant devient vert sur le port `3306`).

### 8.2. Créer la base de données `dental_queue`

- **Où exécuter :** Dans CMD (n'importe où).
- **Commande exacte :**
```cmd
C:\xampp\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS dental_queue CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```
- **Ce que fait la commande :** Se connecte à MySQL avec l'utilisateur `root` (sans mot de passe par défaut sous XAMPP) et crée la base `dental_queue`.
- **Résultat attendu :** La commande se termine sans erreur (aucun texte affiché signifie succès).

### 8.3. Configurer le fichier `backend\.env`
Ouvrez `backend\.env` et vérifiez les lignes suivantes :
```env
APP_NAME="Cabinet Dentaire"
APP_URL=http://localhost:8000
APP_LOCALE=fr

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=dental_queue
DB_USERNAME=root
DB_PASSWORD=
```

### 8.4. Créer les tables et les données de démonstration

- **Où exécuter :** Dans `C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\backend`.
- **Commande exacte :**
```cmd
C:\xampp\php\php.exe artisan migrate:fresh --seed --no-interaction
```
- **Ce que fait la commande :** Crée toutes les tables (`users`, `patients`, `tickets`, `clinic_settings`, `personal_access_tokens`) dans MySQL et insère les comptes et patients de démonstration via `DatabaseSeeder.php`.
- **Résultat attendu :** Toutes les migrations affichent `DONE` et `Seeding database.` se termine sans erreur.

### Architecture réelle du Backend (`backend\`)
- `app\Models\` : `User.php`, `Patient.php`, `Ticket.php`, `ClinicSetting.php`
- `app\Http\Controllers\` : `AuthController.php`, `DashboardController.php`, `PatientController.php`, `TicketController.php`, `UserController.php`, `SettingController.php`
- `app\Http\Middleware\RoleMiddleware.php` (enregistré sous l'alias `role` dans `bootstrap\app.php`)
- `routes\api.php` : 21 routes API REST protégées par `auth:sanctum` et `role:...`
- `database\migrations\` et `database\seeders\DatabaseSeeder.php`

---

## 9. Lancer l'application localement (2 fenêtres CMD)

Assurez-vous d'abord que **MySQL** est démarré dans XAMPP Control Panel.

### Terminal 1 : Lancer le Backend Laravel
- **Où exécuter :** Ouvrez une première fenêtre CMD.
- **Commande exacte :**
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\backend
C:\xampp\php\php.exe artisan serve --host=127.0.0.1 --port=8000
```
- **Ce que fait la commande :** Démarre le serveur API Laravel sur le port `8000`.
- **Résultat attendu :** `Server running on [http://127.0.0.1:8000].`

### Terminal 2 : Lancer le Frontend React
- **Où exécuter :** Ouvrez une deuxième fenêtre CMD.
- **Commande exacte :**
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\frontend
npm run dev -- --host 127.0.0.1 --port 5173
```
- **Ce que fait la commande :** Démarre le serveur de développement Vite pour React.
- **Résultat attendu :** Vite affiche `Local: http://127.0.0.1:5173/`.

---

## 10. Tester l'application dans le navigateur

1. Ouvrez votre navigateur à l'adresse : **`http://127.0.0.1:5173`**
2. Connectez-vous avec l'un des comptes de démonstration :
   - **Administrateur :** `admin@clinique.fr` / `password123` (accès complet + gestion d'équipe et paramètres)
   - **Réceptionniste :** `accueil@clinique.fr` / `password123` (patients, création de tickets, file d'attente)
   - **Dentiste :** `dentiste@clinique.fr` / `password123` (appel patient, démarrage/clôture des consultations)
3. Vérifiez le fonctionnement :
   - Tableau de bord : statistiques du jour, patient actuel et file d'attente.
   - Patients : recherche, fiche détaillée avec historique, ajout et modification.
   - File d'attente : création de ticket, appel du patient suivant, changement de statut.
   - Consultations du jour : ajout de notes et passage au statut *Terminé* ou *Absent*.
   - Statistiques : graphique des 7 derniers jours.
   - Équipe & Paramètres (admin uniquement) : gestion des comptes et préfixe de ticket.

### Vérifier la compilation de production du Frontend (optionnel)
- **Où exécuter :** Dans `C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\frontend`.
- **Commande exacte :**
```cmd
npm run build
```
- **Ce que fait la commande :** Compile le frontend React dans `frontend\dist\` pour vérifier qu'il n'y a aucune erreur de code.
- **Résultat attendu :** `built in ...ms` sans erreur.
