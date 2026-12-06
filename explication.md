# Guide complet : Installer, configurer et lancer Dental Queue Management System (Windows CMD)

Ce guide explique **étape par étape**, avec des **commandes Windows CMD** (Invite de commandes), comment installer les dépendances, configurer **XAMPP (`C:\xampp_new`)**, créer la base de données **MySQL**, configurer **Laravel**, lancer les **migrations**, puis démarrer le **backend** et le **frontend**.

---

## 1. Prérequis et logiciels à installer

1. **Node.js (v18 ou plus récent)** : `https://nodejs.org` (installe automatiquement `npm`).
2. **XAMPP installé dans `C:\xampp_new`** : fournit **PHP 8.3** (`C:\xampp_new\php\php.exe`), **Apache** et **MySQL / MariaDB** (`C:\xampp_new\mysql\bin\mysql.exe`).
3. **Composer** : `https://getcomposer.org` (ou `composer.phar`).
4. **Git** : `https://git-scm.com`.

### Vérifier les installations dans CMD
- **Où exécuter :** Ouvrez **Invite de commandes (CMD)** (touche Windows, tapez `cmd`, puis Entrée).
- **Commande exacte :**
```cmd
node -v && npm -v && C:\xampp_new\php\php.exe -v && C:\xampp_new\mysql\bin\mysql.exe --version
```
- **Ce que fait la commande :** Vérifie les versions de Node.js, npm, PHP et MySQL dans `C:\xampp_new`.
- **Résultat attendu :** Chaque outil affiche sa version sans erreur.

---

## 2. Configurer XAMPP (`C:\xampp_new`) et démarrer MySQL

1. Ouvrez **XAMPP Control Panel** depuis `C:\xampp_new\xampp-control.exe`.
2. Cliquez sur **Start** en face de **MySQL** (port `3306`).
3. *(Optionnel)* Vous pouvez aussi démarrer **Apache** si vous souhaitez accéder à phpMyAdmin (`http://localhost/phpmyadmin`).

---

## 3. Créer la base de données MySQL (`dental_queue`)

- **Où exécuter :** Dans CMD (n'importe où).
- **Commande exacte :**
```cmd
C:\xampp_new\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS dental_queue CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```
- **Ce que fait la commande :** Crée la base de données `dental_queue` dans le serveur MySQL de `C:\xampp_new`.
- **Résultat attendu :** La commande se termine sans erreur.

---

## 4. Installer les dépendances et configurer Laravel (`backend`)

### 4.1. Installer les paquets PHP
- **Où exécuter :** Dans le dossier `backend` du projet.
- **Commande exacte :**
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\backend
composer install
```
- **Ce que fait la commande :** Installe Laravel, Laravel Sanctum et toutes les dépendances PHP dans `backend\vendor\`.
- **Résultat attendu :** Installation terminée sans erreur.

### 4.2. Configurer le fichier `.env`
- **Où exécuter :** Dans `backend`.
- **Commande exacte :**
```cmd
copy .env.example .env
C:\xampp_new\php\php.exe artisan key:generate
```
- **Ce que fait la commande :** Crée votre fichier local `.env` à partir de `.env.example` (sans jamais envoyer `.env` sur GitHub) et génère la clé de chiffrement `APP_KEY`.
- Vérifiez dans `backend\.env` :
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=dental_queue
DB_USERNAME=root
DB_PASSWORD=
```

### 4.3. Exécuter les migrations et insérer les données de départ
- **Où exécuter :** Dans `backend`.
- **Commande exacte :**
```cmd
C:\xampp_new\php\php.exe artisan migrate --seed
```
- **Ce que fait la commande :** Crée toutes les tables (`users`, `patients`, `services`, `guichets`, `tickets`, `consultations`, `clinic_settings`, `personal_access_tokens`) dans MySQL et ajoute les comptes, services, guichets et patients initiaux.
- **Résultat attendu :** Toutes les migrations affichent `DONE` et `Seeding database.` réussit.

---

## 5. Installer les dépendances du Frontend (`frontend`)

- **Où exécuter :** Dans le dossier `frontend`.
- **Commande exacte :**
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\frontend
npm install
```
- **Ce que fait la commande :** Installe React, Vite, Redux Toolkit (`@reduxjs/toolkit`, `react-redux`), React Router (`react-router-dom`) et Axios (`axios`).
- **Résultat attendu :** Dossier `node_modules` créé sans erreur.

---

## 6. Démarrer l'application (2 fenêtres CMD)

### Fenêtre CMD 1 : Lancer le Backend Laravel
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\backend
C:\xampp_new\php\php.exe artisan serve --host=127.0.0.1 --port=8000
```
**Résultat attendu :** `Server running on [http://127.0.0.1:8000].`

### Fenêtre CMD 2 : Lancer le Frontend React
```cmd
cd C:\Users\Amilas\.gemini\antigravity\scratch\dental-queue-app\frontend
npm run dev -- --host 127.0.0.1 --port 5173
```
**Résultat attendu :** `Local: http://127.0.0.1:5173/`

---

## 7. Tester l'application

1. Ouvrez **`http://127.0.0.1:5173`** dans votre navigateur.
2. Connectez-vous avec l'un des 4 rôles :
   - **Administrateur :** `admin@clinique.fr` / `password123`
   - **Réceptionniste :** `accueil@clinique.fr` / `password123`
   - **Dentiste :** `dentiste@clinique.fr` / `password123`
   - **Patient :** `patient@clinique.fr` / `password123` (ou créez un nouveau compte via l'onglet **Inscription patient**).
3. Vérifiez que chaque action (création de patient, création de ticket, appel suivant, consultation, services, guichets) est bien persistée dans MySQL même après rafraîchissement de la page (`F5`).
