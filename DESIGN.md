# Antonio — portfolio web

## Navigation et contenu

L’accueil réunit la présentation, le parcours et les compétences dans une seule page. La sélection de projets et la maquette interactive suivent ces sections. Le catalogue et le contact ont leurs propres pages.

Tsarakaly, MADA MARKET, Gilasy et Vakansy Mada disposent de fiches projet avec leurs captures. Les rubriques de chaque fiche suivent les informations renseignées dans l’administration. Les anciennes pages d’expérimentation redirigent vers le catalogue.

## Typographie et palette

Onest est hébergée dans le dépôt. Sa licence SIL OFL accompagne les fichiers dans `portfolio_site/static/portfolio_site/fonts/`.

Le fond anthracite `#151418` et les surfaces légèrement violacées accompagnent un texte crème `#F5F0E9`. Le lilas `#D6C7FF` signale les actions principales. Les photos et les captures conservent leur palette d’origine.

## Interactions

- Recherche insensible aux accents et accessible avec `/` depuis chaque espace. Les résultats ouvrent les URL des pages.
- La navigation principale relie les trois sections de l’accueil par des ancres. La section visible s’allume au fil de la lecture. Les anciennes adresses de parcours et de compétences redirigent vers les ancres correspondantes.
- Les animations suivent le défilement (scroll scrub) et s’inversent quand on remonte : le contenu de l’accueil s’efface en glissant, les titres arrivent latéralement, les cartes et panneaux montent, les captures ont une parallaxe interne et la maquette interactive se redresse. Chaque élément concerné porte `data-scrub` (`enter`, `exit`, `pass`). Les navigateurs compatibles utilisent les timelines CSS natives ; `scroll-scrub.js` prend le relais ailleurs. La page de contact garde de courtes apparitions CSS. La parallaxe du décor d’accueil est réservée aux grands écrans avec un pointeur précis. Le navigateur gère le défilement et l’historique.
- Pages projet avec navigation par chapitres ; fenêtres natives uniquement pour agrandir les captures de projet.
- Formulaire Django existant : CSRF, validation serveur, limitation de fréquence, erreurs accessibles et conservation des champs en cas de panne réseau.
- Les animations respectent la préférence système de mouvement réduit et toute préférence déjà enregistrée dans le navigateur. Les projets et le formulaire restent accessibles sans JavaScript.

## Vérification

La suite Django couvre les pages publiques, les métadonnées, les redirections, les contenus des fiches, le sitemap et le formulaire.
