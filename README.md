# Portfolio d’AMBININTSOA Antonio

Portfolio Django en français, administrable depuis l’interface Django. L’accueil réunit la présentation, le parcours et les compétences. Le catalogue et le contact partagent la même navigation, la palette anthracite et lilas et la typographie Onest. SQLite fonctionne en local et une URL PostgreSQL active la base de production. L’interface utilise des templates Django, Tailwind CSS compilé et JavaScript.

## Prérequis

- Python 3.11 ou plus récent
- Node.js et npm (pour compiler Tailwind)
- Git (facultatif)

## Installation locale (PowerShell)

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
Copy-Item .env.example .env
npm install
npm run build
python manage.py migrate
python manage.py load_demo_content
python manage.py createsuperuser
python manage.py runserver
```

Ouvrez `http://127.0.0.1:8000/`. L’administration est disponible sur `/admin/`. Le fichier `.env` est chargé automatiquement. Sans configuration SMTP complète, les messages du formulaire sont consultables dans l’administration.

Pour ne pas charger les projets et services d’exemple, omettez `python manage.py load_demo_content`. Les exemples sont des briefs fictifs et sont marqués « Projet de démonstration » ; remplacez-les ou supprimez-les avant publication.

## Styles

Les styles sources sont dans `assets/src/input.css`. Seule la couche de base de Tailwind (Preflight) est utilisée ; les styles du portfolio sont écrits à la main, organisés par section. Tailwind produit `portfolio_site/static/css/site.css` :

```powershell
npm run css:build
npm run css:watch
```

Les images téléversées depuis l’administration génèrent automatiquement des variantes WebP selon leur taille d’affichage. Pour les médias déjà présents, lancez `python manage.py optimize_images` après la mise à jour du code.

Le CSS compilé et Onest (WOFF2, avec le TTF en repli) sont livrés dans le dépôt. Relancez `npm run build` après modification des styles.

## Navigation et aperçu

Pour prévisualiser ce projet localement avec SQLite, lancez `npm run dev`, puis ouvrez `http://127.0.0.1:8011/`. Cette commande active le mode développement sans modifier `.env`. Pour choisir une autre base uniquement pour cet aperçu, exportez `PORTFOLIO_PREVIEW_DATABASE_URL`.

La navigation relie l’accueil, les projets, les compétences, la page À propos et le contact. La page À propos contient le parcours et le portrait. Les anciennes adresses d’explorations, de matières et d’interfaces redirigent vers les projets.

Les pages projet suivent `/projets/<slug>/`. Les captures et les sections renseignées sont affichées selon les données de chaque projet. Les anciennes URL `/realisations/` et `/parcours/` redirigent vers les pages correspondantes.

Le navigateur gère les documents, l’historique et la restauration du défilement : il n’y a ni routeur client ni bibliothèque d’animation. Les animations reposent sur CSS (timelines de défilement natives) et sur de courts scripts sans dépendance. Les liens fonctionnent sans JavaScript, avec les touches modificatrices et dans un nouvel onglet. La recherche (`/`) est disponible depuis chaque page. Les captures peuvent être agrandies dans une fenêtre accessible au clavier.

Les préférences de réduction des animations sont respectées, et le bouton « Réduire les animations » du pied de page permet de les couper manuellement. Le formulaire utilise une réponse JSON pour l’envoi sans navigation, et un repli HTML sans JavaScript. Ses champs restent visibles sur mobile. Sans PDF dans le profil, le lien CV permet d’en faire la demande par e-mail.

La biographie et le parcours sont dans les templates `screens/` et `portfolio_site/presentation.py` (ajoutez une clé `period` et `description` à chaque étape du parcours pour afficher les dates et le détail). Les projets et les compétences restent administrables. Le système visuel et ses choix sont documentés dans [DESIGN.md](DESIGN.md).

Les captures des quatre sites sont référencées dans `portfolio_site/project_cases.py`. La migration `0008_hide_demo_copy` retire les textes de profil du jeu de démonstration et désactive ses services lorsqu’ils ont encore leur description d’origine. Les projets publiés avec une mention de démonstration restent accessibles dans l’administration.

## Administration

- **Profil du site** : nom, métier, présentation, parcours, photo, CV, coordonnées, réseaux, SEO et textes légaux.
- **Projets** : brouillon/publié, catégorie, visuel, galerie, ordre, sélection accueil, étude de cas et champs SEO.
- **Services et compétences** : publication, ordre et contenu.
- **Messages reçus** : les soumissions sont consultables et marquables comme lues.

Les brouillons et les projets de démonstration n’apparaissent ni dans le portfolio, ni dans les détails, ni dans le sitemap. Les catégories sans projet publié sont masquées. Les champs de résultats et les liens professionnels facultatifs ne sont affichés que lorsqu’ils sont renseignés.

## Vérifications

```powershell
python manage.py check
python manage.py check --deploy
python manage.py test
```

`check --deploy` signale les paramètres de sécurité à adapter au proxy et au domaine. La suite couvre les pages, les brouillons, le sitemap, les liens directs, la confidentialité du cache CSRF, les fiches projet, la validation et les réponses JSON du contact, ainsi que l’anti-spam.

## Déploiement

Voir [DEPLOYMENT.md](DEPLOYMENT.md) pour PostgreSQL, variables de production, fichiers statiques, médias persistants, HTTPS et SMTP.

## Informations à compléter

- Remplacer les projets de démonstration par des réalisations réelles ou les retirer.
- Ajouter une photo et un CV PDF si souhaité.
- Vérifier les coordonnées, les liens et les textes avant publication.
- Compléter les mentions légales et la politique de confidentialité dans l’administration.
- Créer une vraie clé `DJANGO_SECRET_KEY` et configurer le domaine, la base PostgreSQL, les médias persistants et le service SMTP.
