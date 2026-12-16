# Shared contracts

Ce dossier contient uniquement les contrats TypeScript échangés entre le backend et le frontend.

- Les interfaces *Response décrivent les réponses JSON de l'API (dates ISO sous forme de chaînes).
- Les types *Input décrivent les données envoyées par le frontend.
- Omit, Partial et Pick construisent des variantes de types sans dupliquer les propriétés.
- Les DTO NestJS avec class-validator, les entités TypeORM et les presenters restent côté backend : ils portent respectivement la validation runtime, la persistance et la transformation des données.
- Le frontend importe ces contrats depuis backend/src/shared/contracts via l'alias @shared.
