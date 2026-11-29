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

## 🚀 Installation et lancement

### 1. Frontend

```bash
cd frontend
npm install
npm run dev
```

### 2. Backend

```bash
cd backend
composer install
php artisan serve
```

### 3. Base de données

- Installer et lancer MySQL.
- Créer une base de données nommée `dental_queue`.
- Configurer les paramètres de connexion dans le fichier `.env` du backend.
- Exécuter les migrations Laravel.

## 📌 État du projet

Projet en cours de développement.

## 👨‍💻 Projet académique

Application Web de Gestion des Files d'Attente pour un Cabinet Dentaire.
