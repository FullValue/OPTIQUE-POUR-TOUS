# Optique pour tous — installation sur Shopify

Contenu :
- `optique-pour-tous-theme.zip` : le thème (Online Store 2.0, 47 sections, 28 gabarits). Contrôle officiel `shopify theme check` : 0 erreur, 0 avertissement.
- `produits.csv` : 422 montures (catalogue réel, une variante par couleur, photos par couleur) + 2 produits techniques : « Options de verres » et « Demande offre 2 paires ».

## 1. Importer les produits (avant le thème)
Produits → Importer → `produits.csv`. Shopify copie les photos depuis les URL du CSV (CDN de lunettespourtous) : l'import prend quelques minutes.
- SKU des variantes : `REF-CODECOULEUR` (la fin sert à afficher la pastille couleur).
- Texte alternatif des images = nom de la couleur (la galerie filtre les photos par couleur : ne pas le modifier).
- Attributs portés par des tags : `Forme:Carré`, `Matière:Acétate`, `Genre:Femme`, plus `Meilleure vente` et `Nouveauté`.

### Le produit « Options de verres » (indispensable)
Handle `options-de-verres`, type `Option verres`, 11 variantes (Progressifs 79 €, Photochromiques 39 €, Solaires 15 €, Aminci 1.6 20 €, 1.67 40 €, 1.74 70 €, Lumière bleue 20 €, UV 10 €, Dégradé 10 €, Polarisant 35 €, Miroir 25 €).
Le configurateur ajoute ces variantes au panier : le total payé au checkout est donc exact. **Ne changez pas les SKU** (OPT-…), changez seulement les prix si besoin.
Pour le cacher : ne l'ajoutez à aucune collection, et ajoutez-lui le métachamp `seo.hidden` = 1 (il est déjà exclu des collections et de la recherche par le thème).

### Le produit « Demande offre 2 paires » (offre 100 % Santé)
Handle `demande-offre-2-paires`, type `Demande offre`, prix **0 €**, sans expédition. Ne le supprimez pas et laissez-le à 0 €.
Dans le configurateur, le client choisit « Offre 2 paires 100 % Santé » au lieu de « Je commande en ligne ». Il prépare ses paires (monture, verres, ordonnance, mutuelle obligatoire), puis valide une **commande à 0 €** : rien à payer en ligne.
Vous recevez la commande avec tout le détail (monture, SKU, verres, fichiers). Vous vérifiez ses droits, vous l'appelez, et il finalise en magasin avec sa carte Vitale.
- Les pages de l'offre envoient vers les montures avec `?offre=1` : le configurateur s'ouvre alors directement en mode offre.
- Réglages (section « Configurateur de verres ») : textes, nombre de paires par demande (2), activation de l'offre.
- Paiement : une commande à 0 € ne demande aucun moyen de paiement chez Shopify. Si le panier contient aussi des articles payants, seuls ceux-ci sont payés.
- Comme ce produit n'a pas d'expédition, une demande seule ne demande pas d'adresse de livraison : le client vient en magasin.

## 2. Collections
Créer des collections automatiques (condition « Type de produit est égal à ») :
| Handle | Condition |
|---|---|
| `optique` | Type = Optique |
| `solaire` | Type = Solaire |
| `lumiere-bleue` | Type = Lumière bleue |
| `enfants` | Type = Enfants |
| `sport` | Type = Sport |
| `meilleures-ventes` | Tag = Meilleure vente |
| `nouveautes` | Tag = Nouveauté |

## 3. Filtres (app gratuite Search & Discovery)
Ajouter les filtres : Disponibilité, Prix, Couleur (option), Type de produit, et les tags (ou métachamps `custom.forme`, `custom.matiere`, `custom.genre` si vous les créez). Si un filtre « Forme » basé sur `custom.forme` existe, les liens de formes du menu l'utilisent automatiquement.

## 4. Thème
Boutique en ligne → Thèmes → Ajouter un thème → Importer un fichier zip → `optique-pour-tous-theme.zip`. Prévisualisez avant de publier.
Réglages du thème : logo, couleurs, types éligibles au configurateur (par défaut `Optique,Enfants`), essayage virtuel, bandeau cookies.

## 5. Pages à créer (Boutique en ligne → Pages), avec leur modèle
| Titre | Handle | Modèle |
|---|---|---|
| L'offre 2 paires | `offre-2-paires` | page.offre |
| Nos services | `services` | page.services |
| Nos verres | `nos-verres` | page.verres |
| Nos magasins | `magasins` | page.magasins |
| Prendre rendez-vous | `rendez-vous` | page.rendez-vous |
| Aide & FAQ | `aide` | page.aide |
| Contact | `contact` | page.contact |
| Envoyer mon ordonnance | `ordonnance` | page.ordonnance |

Le configurateur de verres n'est pas une page : c'est le modèle `product.configurateur`, ouvert par le bouton « Choisir mes verres » de chaque fiche monture.

## 6. Menus (Boutique en ligne → Navigation)
- `main-menu` : Lunettes de vue, Solaires, Lumière bleue, Enfants, Nos verres, L'offre 2 paires, Magasins. Les sous-liens (niveau 2) deviennent le méga-menu.
- Pied de page : `a-propos`, `nos-montures`, `nos-verres`, `services`, `aide`, `footer` (mentions légales, CGV, confidentialité, cookies).

## 7. Magasins (métaobjets)
Paramètres → Données personnalisées → Métaobjets → ajouter une définition **`magasin`** (accès boutique en ligne activé), champs :
`nom`, `adresse`, `code_postal`, `ville`, `pays` (FR/BE), `latitude`, `longitude` (décimal), `telephone`, `ouverture`, `fermeture` (ex. 10:00), `dimanche` (texte libre).
Tant qu'aucun magasin n'est saisi, le localisateur et la prise de RDV affichent 13 **magasins d'exemple** (fictifs, à remplacer).

## 8. Livraison et retrait
Paramètres → Expédition et livraison : livraison offerte (Colissimo), express 9,90 €, et **Retrait en magasin** (activer pour chaque point de vente).

## 9. Avis clients
La section « Avis » défile automatiquement (2 rangées en sens inverse, pause au survol et bouton pause ; réglable : défilement ou carrousel, vitesse, 1 ou 2 rangées). Elle contient des textes d'exemple à remplacer par de vrais avis (2 rangées à partir de 4 avis). Mieux : installez une app d'avis (Judge.me, Avis Vérifiés…) et ajoutez son bloc d'app dans la section.

## Points à valider avec le client
- **Ordonnance = donnée de santé.** Les fichiers importés dans le configurateur sont stockés par Shopify en propriété de ligne de commande (consentement explicite demandé). Faire valider par le DPO : hébergement HDS, durée de conservation, mention dans la politique de confidentialité.
- **Envoi d'ordonnance après commande** : formulaire de contact + réponse à l'e-mail de confirmation (le formulaire Shopify n'accepte pas de pièce jointe). Une app d'upload peut le remplacer.
- **Rendez-vous** : arrivent par e-mail (formulaire de contact). Pour un agenda synchronisé, brancher une app de réservation.
- **Contenus et marques** : photos et descriptions issues du catalogue lunettespourtous ; vérifier les droits d'usage. Les mentions « 100 % Santé / 0 € de reste à charge » doivent correspondre à l'offre réelle du magasin.
