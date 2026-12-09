# Antonio — portfolio web

## Navigation et contenu

L’accueil enchaîne la présentation, le parcours, les compétences, trois projets sélectionnés et un appel à la prise de contact. Le catalogue et le contact ont leurs propres pages.

Tsarakaly, MADA MARKET, Gilasy et Vakansy Mada disposent de fiches projet avec leurs captures. Les rubriques de chaque fiche suivent les informations renseignées dans l’administration. Les anciennes pages d’expérimentation redirigent vers le catalogue.

## Typographie et palette

Onest est hébergée dans le dépôt (WOFF2, TTF en repli). Sa licence SIL OFL accompagne les fichiers dans `portfolio_site/static/portfolio_site/fonts/`.

Les couleurs sont des variables CSS définies en tête de `assets/src/input.css` :

| Rôle | Variable | Valeur |
| --- | --- | --- |
| Fond | `--bg` | `#131217` |
| Surfaces | `--surface`, `--surface-2`, `--surface-3` | `#1a1820`, `#221f29`, `#2a2632` |
| Texte | `--ink` | `#F5F1EA` |
| Texte secondaire | `--muted`, `--subtle` | `#B6AFC0`, `#948DA0` |
| Accent (actions principales) | `--accent` | `#D3C4FF` |

Les photos et les captures conservent leur palette d’origine. Les espacements, rayons et largeurs sont aussi des variables (`--side`, `--content-max`, `--section-space`, `--radius*`).

## Interactions

- Recherche insensible aux accents, accessible avec `/` depuis chaque page.
- La navigation principale relie les sections de l’accueil par des ancres ; la section visible s’allume au fil de la lecture et une barre indique la progression.
- Les animations suivent le défilement (scroll scrub) et s’inversent quand on remonte. Ce qui se pose suit une seule courbe (ease-out) ; la parallaxe reste linéaire. Les grands titres montent depuis leur ligne de base sous un masque (`.scrub-line`), le portrait se découvre comme un rideau, les images restent derrière leur cadre et les cartes se posent en décalé. Chaque sujet porte `data-scrub` (`enter`, `exit`, `pass`) ; les navigateurs compatibles utilisent les timelines CSS natives et `scroll-scrub.js` reproduit les mêmes courbes ailleurs.
- Au survol, les cartes de projet se soulèvent légèrement et leur flèche pivote ; les boutons décalent leur icône.
- Un élément qui reçoit le focus clavier s’affiche toujours au repos, et l’impression n’est pas affectée.
- Les animations respectent la préférence système de mouvement réduit ; le bouton du pied de page permet aussi de les couper. Les projets et le formulaire restent accessibles sans JavaScript.
- Pages projet avec navigation par chapitres ; fenêtres natives pour agrandir les captures.
- Formulaire Django : CSRF, validation serveur, limitation de fréquence, erreurs accessibles et conservation des champs en cas de panne réseau.

## Vérification

La suite Django couvre les pages publiques, les métadonnées, les redirections, les contenus des fiches, le sitemap et le formulaire.
