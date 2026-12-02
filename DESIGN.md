# Antonio — portfolio web

## Navigation et contenu

L’accueil présente une sélection de projets. La navigation donne accès au catalogue, aux compétences, au parcours et au contact. Le portrait figure sur la page À propos.

Tsarakaly, MADA MARKET, Gilasy et Vakansy Mada disposent de fiches projet avec leurs captures. Les rubriques de chaque fiche suivent les informations renseignées dans l’administration. Les anciennes pages d’expérimentation redirigent vers le catalogue.

## Typographie et palette

General Sans pour les titres et boutons, via l’API officielle Fontshare : https://www.fontshare.com/fonts/general-sans. Onest auto-hébergée pour le texte et comme repli ; sa licence SIL OFL accompagne les fichiers dans `portfolio_site/static/portfolio_site/fonts/`.

Fond #080808, surfaces #121212 et #1B1B1B, texte #EEEEEE, secondaire #A7A7A7. Reflets, gradients, grain et illustrations restent monochromes. Les images existantes sont affichées en niveaux de gris, leurs originaux étant conservés.

## Interactions

- Recherche insensible aux accents et accessible avec `/` depuis chaque espace. Les résultats ouvrent les URL des pages.
- Menu plein écran, focus contenu dans la fenêtre, fermeture Échap, flèches haut/bas et Home/End dans les destinations.
- Barre des espaces horizontale sur petit écran, état actif rendu par Django, liens précédent/suivant des fiches projet et fil d’Ariane.
- Navigation native entre documents, avec sortie/entrée GSAP. Aucun routeur client ni historique artificiel : retour, suivant, actualisation et restauration du défilement restent gérés par le navigateur.
- Pages projet avec navigation par chapitres ; fenêtres natives uniquement pour agrandir les captures de projet.
- Formulaire Django existant : CSRF, validation serveur, limitation de fréquence, erreurs accessibles et conservation des champs en cas de panne réseau.
- Animations GSAP et préférence de réduction des animations persistante. Les projets et le formulaire restent accessibles sans JavaScript.

## Vérification

La suite Django couvre les pages publiques, les métadonnées, les redirections, les contenus des fiches, le sitemap et le formulaire.
