# Dental Queue Management System (Architecture Microservices)

## 1. Présentation du projet

**Dental Queue Management System** est une application web destinée à la gestion de la file d'attente, des patients, des guichets d'accueil et des consultations d'un cabinet dentaire.

Le projet est organisé selon une **architecture Microservices simple et claire** adaptée à un projet universitaire :
- **1 Frontend React + Redux Toolkit** (`frontend/`)
- **2 Microservices Laravel indépendants** (`clinic-service/` et `queue-service/`)
- **2 Bases de données MySQL séparées** (`dental_clinic_db` et `dental_queue_db`)

---

## 2. Architecture Microservices

```text
                        ┌────────────────────────────────────┐
                        │  Frontend React + Redux Toolkit    │
                        │     http://127.0.0.1:5173          │
                        └─────────┬───────────────┬──────────┘
                                  │               │
                 API REST (Axios) │               │ API REST (Axios)
                                  ▼               ▼
        ┌─────────────────────────────┐       ┌─────────────────────────────┐
        │     1. Clinic Service       │◄──────│      2. Queue Service       │
        │   http://127.0.0.1:8001     │ HTTP  │   http://127.0.0.1:8002     │
        │   (Laravel + Sanctum)       │       │        (Laravel API)        │
        └──────────────┬──────────────┘       └──────────────┬──────────────┘
                       │                                     │
                       ▼                                     ▼
        ┌─────────────────────────────┐       ┌─────────────────────────────┐
        │   MySQL: dental_clinic_db   │       │    MySQL: dental_queue_db   │
        │ users, patients, services,  │       │   tickets, consultations    │
        │ guichets, clinic_settings   │       │                             │
        └─────────────────────────────┘       └─────────────────────────────┘
```

### Rôle de chaque microservice

1. **Clinic Service (`clinic-service/`, Port `8001`, Base `dental_clinic_db`)**
   - Authentification des utilisateurs via Laravel Sanctum (`/api/login`, `/api/register`, `/api/logout`, `/api/me`).
   - Gestion des utilisateurs et des 4 rôles (`admin`, `receptionist`, `dentist`, `patient`).
   - Gestion des patients (`/api/patients`).
   - Gestion des services dentaires (`/api/services`), des guichets (`/api/guichets`) et des paramètres du cabinet (`/api/settings`).
   - Endpoint `/api/clinic-context` permettant à `Queue Service` de récupérer les informations de référence via HTTP.

2. **Queue Service (`queue-service/`, Port `8002`, Base `dental_queue_db`)**
   - Gestion des tickets journaliers et de la file d'attente (`/api/tickets`, `/api/tickets/call-next`, `/api/tickets/{id}/status`).
   - Gestion des consultations dentaires (`/api/consultations`, `/api/consultations/today`).
   - Tableau de bord et statistiques (`/api/dashboard`, `/api/statistics`).
   - Vérification des jetons d'authentification et récupération des données patients/services/guichets par requêtes HTTP simples vers `Clinic Service`.

---

## 3. Technologies utilisées

- **Frontend :** React 19, Vite 8, Redux Toolkit, React Redux, React Router DOM 7, Axios, CSS3
- **Backend :** PHP 8.2+ (PHP 8.3 sous XAMPP), Laravel 12, Laravel Sanctum 4
- **Base de données :** MySQL / MariaDB (XAMPP `C:\xampp_new`)

---

## 4. Structure du projet

```text
dental-queue-app/
├── clinic-service/        # Microservice 1 : Auth, Utilisateurs, Patients, Services, Guichets
│   ├── app/
│   ├── database/
│   ├── routes/api.php
│   └── .env.example
├── queue-service/         # Microservice 2 : Tickets, File d'attente, Consultations, Statistiques
│   ├── app/
│   ├── database/
│   ├── routes/api.php
│   └── .env.example
├── frontend/              # Application React + Redux Toolkit
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/api.js
│   │   └── store/
│   └── package.json
├── explication.md
└── README.md
```

---

## 5. Prérequis et configuration des deux bases de données MySQL

### Prérequis
- **Node.js (v18+)** et **npm**
- **XAMPP** installé dans `C:\xampp_new` (PHP 8.2+ et MySQL / MariaDB sur le port `3306`)
- **Composer** (ou `composer.phar` présent à la racine du projet)

### Démarrer MySQL et créer les 2 bases de données
1. Ouvrez `C:\xampp_new\xampp-control.exe` et cliquez sur **Start** en face de **MySQL** (port `3306`).
2. Dans une fenêtre **CMD**, créez les deux bases séparées :
```cmd
C:\xampp_new\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS dental_clinic_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; CREATE DATABASE IF NOT EXISTS dental_queue_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

---

## 6. Étapes d'installation (Windows CMD)

### 6.1. Installer et migrer `Clinic Service`
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\clinic-service
C:\xampp_new\php\php.exe ..\composer.phar install
copy .env.example .env
C:\xampp_new\php\php.exe artisan key:generate
```
Vérifiez dans `clinic-service\.env` :
```env
APP_URL=http://127.0.0.1:8001
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=dental_clinic_db
DB_USERNAME=root
DB_PASSWORD=
```
Puis exécutez les migrations et les données de test :
```cmd
C:\xampp_new\php\php.exe artisan migrate --seed
```

### 6.2. Installer et migrer `Queue Service`
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\queue-service
C:\xampp_new\php\php.exe ..\composer.phar install
copy .env.example .env
C:\xampp_new\php\php.exe artisan key:generate
```
Vérifiez dans `queue-service\.env` :
```env
APP_URL=http://127.0.0.1:8002
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=dental_queue_db
DB_USERNAME=root
DB_PASSWORD=
CLINIC_SERVICE_URL=http://127.0.0.1:8001
```
Puis exécutez les migrations et les données de test :
```cmd
C:\xampp_new\php\php.exe artisan migrate --seed
```

### 6.3. Installer les dépendances du Frontend
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\frontend
npm install
```

---

## 7. Commandes exactes pour lancer le projet (3 fenêtres CMD)

Assurez-vous que **MySQL** est démarré dans `C:\xampp_new\xampp-control.exe`.

### Fenêtre CMD 1 : Lancer `Clinic Service` (Port 8001)
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\clinic-service
C:\xampp_new\php\php.exe artisan serve --host=127.0.0.1 --port=8001
```

### Fenêtre CMD 2 : Lancer `Queue Service` (Port 8002)
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\queue-service
C:\xampp_new\php\php.exe artisan serve --host=127.0.0.1 --port=8002
```

### Fenêtre CMD 3 : Lancer le Frontend React (Port 5173)
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\frontend
npm run dev -- --host 127.0.0.1 --port 5173
```

---

## 8. URLs et utilisation locale

- **Application Web (Frontend React) :** `http://127.0.0.1:5173`
- **API Clinic Service :** `http://127.0.0.1:8001/api`
- **API Queue Service :** `http://127.0.0.1:8002/api`
- **phpMyAdmin (si Apache est démarré) :** `http://localhost/phpmyadmin`

*(Si vous clonez ce dépôt sur un autre poste, utilisez `composer install` si Composer est installé globalement, créez vos fichiers `.env` à partir des `.env.example`, configurez vos propres identifiants MySQL, puis lancez `php artisan migrate --seed` dans chacun des deux microservices.)*

---

## 9. Erreurs courantes et solutions

- **`Service Clinic indisponible` (erreur 503 sur Queue Service) :** Vérifiez que `clinic-service` tourne bien sur `http://127.0.0.1:8001` et que `CLINIC_SERVICE_URL=http://127.0.0.1:8001` est bien présent dans `queue-service\.env`.
- **`SQLSTATE[HY000] [1049] Unknown database` :** Créez bien les deux bases `dental_clinic_db` et `dental_queue_db` dans MySQL avant de lancer les migrations.
- **`npm` bloqué dans PowerShell (`npm.ps1`) :** Utilisez **Invite de commandes (CMD)** au lieu de PowerShell.
- **Port `8001`, `8002` ou `5173` déjà utilisé :** Fermez les terminaux précédents avec `Ctrl + C` avant de relancer.
