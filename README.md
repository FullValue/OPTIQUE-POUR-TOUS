# Optique pour tous — maquette fonctionnelle

Site e-commerce (prototype HTML/CSS/JS, sans dépendance) reprenant la structure et les parcours de lunettespourtous.com, avec une direction artistique inspirée d’Apple et le périmètre du devis **ULY-OPT-0831-02**.

## Lancer en local

```bash
python3 -m http.server 4321
```

Puis ouvrir http://localhost:4321.

## Pages

| Page | Contenu | Devis |
|---|---|---|
| `index.html` | Campagnes, réassurance, meilleures ventes, offre 2 paires, collections, commande à distance, magasin, avis, newsletter | §1, §9, §11 |
| `collection.html` | Catalogue filtrable (genre, forme, couleur, matière, prix, dispo), tri, URL partageable | §3 |
| `produit.html` | Galerie, coloris, éligibilité, délai de livraison, stock magasins, verres, avis, suggestions | §3, §11 |
| `configurateur.html` | Correction → verres (usage, teinte, amincissement) → options → ordonnance (upload / saisie / plus tard + mutuelle) → récap | §4, §5, §6 |
| `commande.html` | Coordonnées → livraison / express / retrait magasin → validation + confirmation | §8, §10 |
| Essayage virtuel (modale) | Caméra ou photo, suivi auto du visage (API FaceDetector si dispo), réglages manuels, capture | §7 |
| `offre.html` | Offre 2 paires · 0 €, conditions, étapes, FAQ | §9 |
| `services.html` | Prix, délais, 2e paire, garanties, personnalisation, enfants, livraison, examen de vue | §9 |
| `verres.html`, `magasins.html`, `rdv.html`, `infos.html` | Verres, store locator + carte, prise de RDV (.ics), FAQ / suivi / contact / légal | — |

## Données

- `assets/js/catalog.js` : **422 modèles réels** générés depuis le catalogue Shopify (photos, coloris, prix, formes, matières, genres). Régénération : `python3 tools/extract.py <dossier_source> assets/js/catalog.js`.
- `assets/js/data.js` : magasins, avis, verres et **règles tarifaires du configurateur** (`RC.CONFIG`).

## À fournir ou valider par le client

- Magasins (adresses, horaires, téléphones) et avis clients : ce sont des **exemples**.
- Suppléments du configurateur (progressifs +79 €, amincis, teintes…) : **hypothèses** à valider.
- Mentions légales, CGV, politique de confidentialité (blocs signalés en jaune dans `infos.html`).
- Formulations réglementaires 100 % Santé.
- Photos : actuellement servies par le CDN Shopify source ; à réimporter dans la boutique Optique pour tous.

## Passage en production (Shopify)

Convertir les pages en sections et templates Liquid. Brancher le panier sur l’API Ajax Cart, avec la configuration des verres en propriétés de ligne. Envoyer les ordonnances via une app d’upload, gérer le stock par emplacement et utiliser le checkout Shopify. Le paiement, l’e-mail et le suivi de commande sont simulés dans la maquette (localStorage).
