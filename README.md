# La boîte à excuses du dev

TP3 Automatisation — BUT INFO 3. Suivez l'énoncé du TP.

> **À compléter par l'équipe** (voir l'énoncé du TP).

## Équipe

| Nom | Rôle |
|THIS|Collaborateur|
|Denoyelle| Proprio de ses morts|

## Production

URL : (https://tp3-2.vercel.app/)

## Lancer le projet en local

_À compléter : commandes Podman (volume, conteneur, scripts SQL), `.env.local`, `npm install`, `npm run dev`._

podman volume create excuses-data

podman run -d \
  --name excuses-db \
  -e POSTGRES_USER=excuses \
  -e POSTGRES_PASSWORD=excuses \
  -e POSTGRES_DB=excuses \
  -v excuses-data:/var/lib/postgresql/data \
  -p 5432:5432 \
  docker.io/library/postgres:16

podman exec -i excuses-db psql -U excuses -d excuses < db/schema.sql
podman exec -i excuses-db psql -U excuses -d excuses < db/seed.sql

cp .env.example .env.local -> puis on remplace le DATABASE_URL par celui donnée

npm run dev

Et le projet se lance. 

## Tests à la main

Pour chaque fonctionnalité : « conforme » ou « écart constaté » (décrivez l'écart).

| Fonctionnalité | Local | Production |
|---|---|---|
| F1 — Lister les excuses |conforme|conforme|
| F2 — Ajouter une excuse |conforme|conforme|
| F3 — Voter |conforme|conforme|
| F5 — Dégainer une excuse |conforme|conforme|
| F6 — Filtrer par catégorie |conforme|conforme|

## Réponses aux questions de la partie 1

1. Les excuses sont toujours là.On supprime le conteneur mais on ne supprime pas le volume donc quand on récréer le conteneur il peut récupérer les données qui lui sont lié. 
2. Le .env.local n'est pas commité car dans le gitignore. On laisse à la place le .env.exemple pour que la personne comprenne qu'il faille le remplir/modifier poru que le projet fonctionne. 

## Capture : fusion bloquée par la CI

On a oublié de screen mais c'est bien griser quand on essaye de merger une branche qui n'a pas passé la CI. 
