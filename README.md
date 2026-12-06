# 🦷 Dental Queue Management System

## 📌 Présentation du projet

**Dental Queue Management System** est une application web destinée à la gestion des files d'attente dans un cabinet dentaire.

L'application permet de gérer les patients, organiser les rendez-vous et les consultations, suivre l'ordre de passage des patients et faciliter le travail du personnel du cabinet.

## 🎯 Objectifs

- Améliorer l'organisation des patients dans le cabinet dentaire.
- Réduire le temps d'attente des patients.
- Faciliter la gestion des consultations.
- Assurer un suivi efficace des patients.
- Simplifier le travail du dentiste et du personnel de réception.

## 👥 Utilisateurs de l'application

L'application propose différents rôles :

- **Patient :** consulter les informations liées à son passage et à sa file d'attente.
- **Réceptionniste :** gérer les patients et organiser la file d'attente.
- **Dentiste :** consulter les patients, gérer les consultations et suivre les dossiers médicaux.
- **Administrateur :** gérer les utilisateurs et superviser le système.

## ⚙️ Fonctionnalités principales

- Authentification et gestion des utilisateurs.
- Gestion des patients (ajout, modification, suppression et consultation).
- Gestion de la file d'attente.
- Gestion des consultations.
- Suivi de l'état des patients.
- Tableau de bord.
- Statistiques et suivi de l'activité du cabinet.

## 🛠️ Technologies utilisées

### Frontend
- React.js
- Vite
- Redux Toolkit
- React Router
- Axios
- CSS3

### Backend
- Laravel
- PHP
- Laravel Sanctum

### Base de données
- MySQL

### Outils de développement
- Visual Studio Code
- Git
- GitHub
- XAMPP

## 📂 Structure du projet

```text
dental-queue-app/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── store/
│   │   └── App.jsx
│   └── package.json
│
├── backend/
│   ├── app/
│   ├── routes/
│   ├── database/
│   └── ...
│
└── README.md
```

## 🚀 Installation et lancement (Windows CMD avec XAMPP `C:\xampp_new`)

### 1. Base de données MySQL (`xampp_new`)

1. Ouvrez **XAMPP Control Panel** (`C:\xampp_new\xampp-control.exe`) et démarrez **MySQL** (port `3306`).
2. Créez la base `dental_queue` :

```cmd
C:\xampp_new\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS dental_queue CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### 2. Backend Laravel

```cmd
cd backend
copy .env.example .env
C:\xampp_new\php\php.exe artisan key:generate
C:\xampp_new\php\php.exe artisan migrate --seed
C:\xampp_new\php\php.exe artisan serve --host=127.0.0.1 --port=8000
```

### 3. Frontend React + Vite

```cmd
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

Ouvrez ensuite `http://127.0.0.1:5173`. Consultez [explication.md](./explication.md) pour le guide complet pas à pas.

## 🔐 Comptes de démonstration

- **Administrateur :** `admin@clinique.fr` / `password123`
- **Réceptionniste :** `accueil@clinique.fr` / `password123`
- **Dentiste :** `dentiste@clinique.fr` / `password123`
- **Patient :** `patient@clinique.fr` / `password123`

## 📌 État du projet

Application complète et fonctionnelle connectée à MySQL (`feature/database`, `feature/backend`, `feature/frontend` fusionnées sur `main`).

## 👨‍💻 Projet académique

Application Web de Gestion des Files d'Attente pour un Cabinet Dentaire.
