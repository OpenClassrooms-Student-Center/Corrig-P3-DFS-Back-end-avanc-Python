# Exercice 2 : API REST Django

## Objectif pédagogique

Structurer une API REST simple qui délègue les règles métier au service.

## Étape 1 : Organisation

Les serializers valident les données entrantes, les vues coordonnent la requête et le service effectue la mutation.

## Étape 2 : Endpoints

Les trois routes EquipIT sont exposées sous `/api/equipment/` avec les verbes HTTP prévus.

## Étape 3 : Gestion des erreurs

Les exceptions métier sont converties en réponses HTTP sans exposer de détails internes.

## Étape 4 : Vérification

Les tests API vérifient le parcours d'emprunt et le comportement d'une ressource inconnue.

## Étape 5 : Interface web

Dans `equipment/static/equipment/equipment-api.js`, les données simulées sont remplacées par des appels `fetch` vers `/api/equipment/`. Les requêtes `PUT` envoient le jeton CSRF du formulaire dans l'en-tête `X-CSRFToken`, et un refus `409` ou `404` est affiché à l'utilisateur. Le parcours se vérifie sur `http://127.0.0.1:8000/`, en français et en anglais.