# FLOWSPOT

Application web de gestion de files d'attente et de clients.

FLOWSPOT permet de créer des files d'attente, d'enregistrer des clients, de les inscrire dans une file et de suivre l'avancement de leurs tickets.

## Architecture

- `frontend/` : Next.js 15, React 19 et TypeScript.
- `backend/` : NestJS 11, TypeScript et TypeORM.
- Base de données : PostgreSQL.
- Contrats TypeScript partagés : `backend/src/shared/`, consommés par le frontend via l'alias `@shared/*`.

Le backend est organisé par fonctionnalité : `clients/`, `queues/` et `queue-entries/`. Chaque fonctionnalité sépare ses DTO, entités, presenters, controller et service.

Les controllers valident les entrées via le `ValidationPipe` global, délèguent la logique métier aux services et convertissent les entités en presenters avec `plainToInstance()`.

## Prérequis

- Node.js 20 ou supérieur.
- npm.
- PostgreSQL 15 ou supérieur.

## Configuration

### Backend

Dans le dossier `backend`, crée un fichier `.env` à partir de `.env.example` et renseigne les paramètres de connexion PostgreSQL ainsi que le port de l'API.

Variables couramment utilisées :

- `PORT` : port HTTP du backend (3001 par défaut).
- `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE` : connexion PostgreSQL.
- `DB_SYNCHRONIZE` : synchronisation automatique du schéma TypeORM. À désactiver en production.
- `JWT_SECRET` : clé secrète utilisée pour signer les tokens JWT.
- `JWT_EXPIRES_IN_SECONDS` : durée de validité du token en secondes.

Crée une base PostgreSQL nommée `flowspot` si tu conserves la valeur par défaut.

## Installation et lancement

Ouvre deux terminaux.

Terminal 1 — backend :

```bash
cd backend
npm install
npm run start:dev
```

L'API est disponible sur http://localhost:3001/api.

Terminal 2 — frontend :

```bash
cd frontend
npm install
npm run dev
```

L'application est disponible sur http://localhost:3000.

## Rôles et permissions (RBAC)

FLOWSPOT utilise un contrôle d'accès basé sur les rôles (RBAC) avec un masque de bits (`permissionMask`). Chaque permission correspond à un bit (`1 << n`) et les permissions d'un rôle sont combinées avec l'opérateur `|`. Le backend vérifie les droits avec l'opérateur `&` dans un guard global.

| Rôle | Droits |
| --- | --- |
| `ADMIN` | Tous les droits, y compris la gestion des rôles. |
| `EMPLOYEE` | Lecture et modification des clients, files et tickets. |
| `VIEWER` | Consultation des clients, files et tickets uniquement. |

Le rôle est stocké dans la colonne `role` de la table `users`, et le masque correspondant dans `permissionMask`. Toute nouvelle inscription reçoit le rôle `EMPLOYEE`. Aucun e-mail administrateur n'est configuré dans le fichier `.env`.

### Désigner le premier administrateur

Comme la route de modification des rôles est réservée aux administrateurs, le premier compte ADMIN doit être désigné directement dans PostgreSQL. Après avoir créé ton compte normalement, exécute cette requête en remplaçant l'adresse e-mail :

```sql
UPDATE users
SET role = 'ADMIN',
    "permissionMask" = 127
WHERE email = 'ton-adresse-email@example.com';
```

La colonne `permissionMask` doit correspondre au rôle : `ADMIN = 127`, `EMPLOYEE = 63`, `VIEWER = 21`. Pour les changements suivants, un administrateur peut utiliser l'API.

Un administrateur peut consulter les utilisateurs avec `GET /api/auth/users` et modifier un rôle avec `PATCH /api/auth/users/:id/role`, en envoyant par exemple `{ "role": "VIEWER" }`. Ces deux routes exigent la permission `ROLE_MANAGE`.

## Fonctionnalités disponibles

- Création et consultation des files d'attente.
- Création et consultation des clients.
- Inscription d'un client dans une file.
- Consultation des tickets d'une file.
- Modification du statut d'un ticket (En attente, En cours, Terminé).
- Suppression d'un ticket ou d'un client.

Les données affichées par l'interface sont chargées depuis l'API NestJS et la base PostgreSQL. Aucun jeu de données fictives n'alimente les listes de clients, de files ou de tickets.

## Vérifications

Backend :

```bash
cd backend
npm run build
npm run lint
```

Frontend :

```bash
cd frontend
npx tsc --noEmit
npm run build
```
