# Antonio — portfolio web

## Navigation et contenu

L’accueil réunit la présentation, le parcours et les compétences dans une seule page. La sélection de projets et la maquette interactive suivent ces sections. Le catalogue et le contact ont leurs propres pages.

« À propos » s’ouvre sur une phrase signature (« Encore étudiant, déjà en production. », modifiable dans l’administration), puis trois cartes de preuves : les sites en ligne (projets publics ayant une adresse, chacun lié à sa fiche), le nombre de compétences et de domaines (le même calcul que la section Compétences), et la qualité mesurée de ce portfolio, datée par `QUALITY_MEASURED` dans `presentation.py` (à mettre à jour après chaque audit). Le parcours suit trois étapes : formation, alternance, sites en ligne. La disponibilité, les langues, l’année de début et la devise sont des champs facultatifs du profil : rien ne s’affiche tant qu’ils sont vides.

Tsarakaly, MADA MARKET, Gilasy et Vakansy Mada disposent de fiches projet avec leurs captures. Les rubriques de chaque fiche suivent les informations renseignées dans l’administration. Les anciennes pages d’expérimentation redirigent vers le catalogue.

## Typographie et palette

Onest est hébergée dans le dépôt. Sa licence SIL OFL accompagne les fichiers dans `portfolio_site/static/portfolio_site/fonts/`.

Le fond anthracite `#151418` et les surfaces légèrement violacées accompagnent un texte crème `#F5F0E9`. Le lilas `#D6C7FF` signale les actions principales. Les photos et les captures conservent leur palette d’origine.

## Interactions

- La navigation principale relie les trois sections de l’accueil par des ancres. La section visible s’allume au fil de la lecture. Les anciennes adresses de parcours et de compétences redirigent vers les ancres correspondantes.
- Les animations suivent le défilement (scroll scrub) et s’inversent quand on remonte. Ce qui se pose suit une seule courbe (ease-out) ; la parallaxe reste linéaire pour que la profondeur suive exactement le défilement. Les grands titres montent depuis leur ligne de base sous un masque (`.scrub-line`), les images restent derrière leur cadre, les cartes se posent de 56 px, la maquette s’ouvre à pleine largeur, et l’accueil recule pendant que les mots-clés passent au premier plan. Chaque sujet porte `data-scrub` (`enter`, `exit`, `pass`) ; les navigateurs compatibles utilisent les timelines CSS natives et `scroll-scrub.js` reproduit les mêmes courbes ailleurs. Un élément qui reçoit le focus clavier s’affiche toujours au repos, et l’impression n’est pas affectée. « À propos » et « Parcours » ne suivent pas le défilement : chaque bloc se dévoile une fois (`data-unveil`, `site.js`), et les blocs côte à côte partent ensemble sur la même horloge (1,5 s, une seule courbe, uniquement `transform` et `opacity`) ; seul le décor violet dérive avec le défilement. La page de contact garde de courtes apparitions CSS.
- Pages projet avec navigation par chapitres ; fenêtres natives uniquement pour agrandir les captures de projet.
- Formulaire Django existant : CSRF, validation serveur, limitation de fréquence, erreurs accessibles et conservation des champs en cas de panne réseau.
- Les animations respectent la préférence système de mouvement réduit et toute préférence déjà enregistrée dans le navigateur. Les projets et le formulaire restent accessibles sans JavaScript.

## Vérification

La suite Django couvre les pages publiques, les métadonnées, les redirections, les contenus des fiches, le sitemap et le formulaire.
