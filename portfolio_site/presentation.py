from django.urls import reverse

SCREEN_DEFINITIONS = [
    ('home', 'Accueil'),
    ('about', 'À propos'),
    ('skills', 'Compétences'),
    ('project_list', 'Projets'),
    ('contact', 'Contact'),
]
SCREEN_LABELS = dict(SCREEN_DEFINITIONS)
HOME_SECTIONS = {'home', 'about', 'skills'}

PAGE_DESCRIPTIONS = {
    'home': 'AMBININTSOA Antonio, développeur web à Madagascar. Découvrez ses sites vitrines et plateformes web, pensés pour le mobile et l’ordinateur.',
    'project_list': 'Découvrez les réalisations web d’Antonio dans la restauration, le commerce en ligne et le tourisme, avec les fonctionnalités et les captures des sites.',
    'skills': 'Les compétences full stack d’AMBININTSOA Antonio, des interfaces web et des API Django au déploiement et au travail en équipe.',
    'contact': 'Contactez AMBININTSOA Antonio pour discuter d’un projet web, proposer une collaboration ou poser une question sur ses réalisations.',
}

SKILL_GROUPS = (
    ('frontend', 'Frontend Development', 'Frontend', 'layout'),
    ('backend', 'Backend Development', 'Backend', 'server'),
    ('database', 'Database', 'Données', 'database'),
    ('tools', 'Tools & Technologies', 'Outils', 'tools'),
    ('deployment', 'Deployment & Environment', 'Déploiement', 'arrow-up'),
    ('soft-skills', 'Soft Skills', 'Soft skills', 'person'),
)

SKILL_GROUP_ALIASES = {
    'front-end': 'frontend', 'back-end': 'backend', 'données': 'database',
    'bases de données': 'database', 'outils': 'tools', 'déploiement': 'deployment',
}
SKILL_NAME_ALIASES = {'html': 'HTML5', 'css': 'CSS3', 'react': 'React.js'}
SKILL_ICONS = {
    'html5': 'html5', 'css3': 'css', 'javascript': 'javascript', 'react.js': 'react',
    'bootstrap': 'bootstrap', 'python': 'python', 'django': 'django',
    'django rest framework': 'django', 'postgresql': 'postgresql', 'mysql': 'mysql',
    'sqlite': 'sqlite', 'git': 'git', 'github': 'github', 'npm': 'npm',
    'postman': 'postman', 'figma': 'figma', 'vercel': 'vercel', 'render': 'render',
    'linux': 'linux',
}
PRIMARY_SKILLS = {'javascript', 'react.js', 'python', 'django', 'postgresql', 'git', 'vercel'}

# Measured on this portfolio (no horizontal overflow and CLS 0 from 320 to 2560 px, reduced motion
# honoured, readable without JavaScript). Update the date after each new audit.
QUALITY_MEASURED = 'décembre 2026'

EXPERIENCES = [
    {'kind': 'Formation', 'title': 'ESTI Antanimena', 'role': 'Deuxième année de licence'},
    {'kind': 'Alternance', 'title': 'Befiana Platform', 'role': 'Développeur web'},
]


def navigation():
    return [
        {'key': key, 'label': label, 'url': home_section_url(key), 'anchor': key}
        if key in HOME_SECTIONS else {'key': key, 'label': label, 'url': reverse(key)}
        for key, label in SCREEN_DEFINITIONS
    ]


def home_section_url(anchor):
    return f'{reverse("home")}#{anchor}'


def skill_groups(skills):
    groups = {
        key: {'key': key, 'name': name, 'label': label, 'icon': icon, 'skills': []}
        for key, name, label, icon in SKILL_GROUPS
    }
    lookup = {name.casefold(): key for key, name, _, _ in SKILL_GROUPS}
    lookup.update({label.casefold(): key for key, _, label, _ in SKILL_GROUPS})
    lookup.update(SKILL_GROUP_ALIASES)
    skills = list(skills)
    names = {skill.name.casefold() for skill in skills}
    seen = set()
    for skill in skills:
        alias = SKILL_NAME_ALIASES.get(skill.name.casefold())
        if alias and alias.casefold() in names:
            continue
        name = alias or skill.name
        normalized = name.casefold()
        if normalized in seen:
            continue
        seen.add(normalized)
        group = groups[lookup.get(skill.group.strip().casefold(), 'tools')]
        group['skills'].append({
            'name': name, 'icon': SKILL_ICONS.get(normalized), 'primary': normalized in PRIMARY_SKILLS,
        })
    return [group for group in groups.values() if group['skills']]


def project_wall(projects, columns=5, rows=5):
    """Columns of project captures for the home hero's wall, desktop and mobile views mixed so
    that neighbouring tiles differ. Captures repeat when there are fewer than the wall holds."""
    desktops = [
        {'src': p.small_preview_url, 'srcset': p.static_preview_srcset or p.cover_srcset, 'kind': 'desktop', 'project': p}
        for p in projects if p.small_preview_url
    ]
    mobiles = [{'src': p.mobile_preview_url, 'kind': 'mobile', 'project': p} for p in projects if p.mobile_preview_url]
    if not desktops and not mobiles:
        return []
    pattern = ('desktop', 'mobile', 'desktop', 'desktop', 'mobile')
    wall = []
    for column in range(columns):
        tiles = []
        for row in range(rows):
            pool = mobiles if pattern[(row + column) % len(pattern)] == 'mobile' and mobiles else desktops or mobiles
            tiles.append(pool[(column * 2 + row) % len(pool)])
        wall.append(tiles)
    return wall
