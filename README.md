# FLOWSPOT

Plateforme web de gestion de files d'attente.

## Structure

- `frontend/` : Next.js, React et TypeScript.
- `backend/` : NestJS, TypeScript et PostgreSQL (TypeORM).

## Prérequis

- Node.js 20+
- npm
- PostgreSQL 15+

## Démarrage du frontend

```bash
cd frontend
npm install
npm run dev
```

Ouvrir http://localhost:3000.

## Démarrage du backend

Créer une base PostgreSQL `flowspot`, puis copier `.env.example` vers `.env` et adapter les identifiants.

```bash
cd backend
npm install
npm run start:dev
```

L'API sera disponible sur http://localhost:3001/api.

## État actuel

Le frontend utilise des données de démonstration pour construire l'interface. Le backend expose une route de santé et une première API de files d'attente connectée à PostgreSQL. L'authentification, les comptes professionnels, les WebSockets et les notifications seront ajoutés dans les prochaines étapes.
