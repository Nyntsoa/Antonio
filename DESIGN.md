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
- Les animations suivent le défilement (scroll scrub) et s’inversent quand on remonte. Ce qui se pose suit une seule courbe (ease-out) ; la parallaxe reste linéaire pour que la profondeur suive exactement le défilement. Les grands titres montent depuis leur ligne de base sous un masque (`.scrub-line`), le portrait se découvre comme un rideau avec un contre-zoom, les images restent derrière leur cadre, les cartes se posent de 56 px, la maquette s’ouvre à pleine largeur, et l’accueil recule pendant que les mots-clés passent au premier plan. Chaque sujet porte `data-scrub` (`enter`, `exit`, `pass`) ; les navigateurs compatibles utilisent les timelines CSS natives et `scroll-scrub.js` reproduit les mêmes courbes ailleurs. Un élément qui reçoit le focus clavier s’affiche toujours au repos, et l’impression n’est pas affectée. La page de contact garde de courtes apparitions CSS.
- Pages projet avec navigation par chapitres ; fenêtres natives uniquement pour agrandir les captures de projet.
- Formulaire Django existant : CSRF, validation serveur, limitation de fréquence, erreurs accessibles et conservation des champs en cas de panne réseau.
- Les animations respectent la préférence système de mouvement réduit et toute préférence déjà enregistrée dans le navigateur. Les projets et le formulaire restent accessibles sans JavaScript.

## Vérification

La suite Django couvre les pages publiques, les métadonnées, les redirections, les contenus des fiches, le sitemap et le formulaire.
