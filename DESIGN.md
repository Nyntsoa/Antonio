# Antonio — portfolio web

## Navigation et contenu

L’accueil présente Antonio, sa sélection de projets et la maquette interactive. La navigation donne accès au catalogue, aux compétences, au parcours et au contact.

Tsarakaly, MADA MARKET, Gilasy et Vakansy Mada disposent de fiches projet avec leurs captures. Les rubriques de chaque fiche suivent les informations renseignées dans l’administration. Les anciennes pages d’expérimentation redirigent vers le catalogue.

## Typographie et palette

Onest est hébergée dans le dépôt. Sa licence SIL OFL accompagne les fichiers dans `portfolio_site/static/portfolio_site/fonts/`.

Le fond anthracite `#151418` et les surfaces légèrement violacées accompagnent un texte crème `#F5F0E9`. Le lilas `#D6C7FF` signale les actions principales. Les photos et les captures conservent leur palette d’origine.

## Interactions

- Recherche insensible aux accents et accessible avec `/` depuis chaque espace. Les résultats ouvrent les URL des pages.
- Navigation principale persistante, défilable horizontalement sur petit écran. Django rend l’état actif, le fil d’Ariane et les liens précédent et suivant des fiches projet.
- Le navigateur ouvre les pages directement et gère l’historique et le défilement. GSAP anime les révélations au scroll.
- Pages projet avec navigation par chapitres ; fenêtres natives uniquement pour agrandir les captures de projet.
- Formulaire Django existant : CSRF, validation serveur, limitation de fréquence, erreurs accessibles et conservation des champs en cas de panne réseau.
- Animations GSAP et préférence de réduction des animations persistante. Les projets et le formulaire restent accessibles sans JavaScript.

## Vérification

La suite Django couvre les pages publiques, les métadonnées, les redirections, les contenus des fiches, le sitemap et le formulaire.
