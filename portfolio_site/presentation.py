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
    ('frontend', 'Développement front-end', 'Front-end', 'layout'),
    ('backend', 'Développement back-end', 'Back-end', 'server'),
    ('database', 'Bases de données', 'Données', 'database'),
    ('tools', 'Outils et méthodes', 'Outils', 'tools'),
    ('deployment', 'Déploiement et environnement', 'Déploiement', 'arrow-up'),
    ('soft-skills', 'Savoir-être', 'Savoir-être', 'person'),
)

# Group names accepted from the administration, including the former English labels.
SKILL_GROUP_ALIASES = {
    'frontend': 'frontend', 'frontend development': 'frontend',
    'backend': 'backend', 'backend development': 'backend',
    'database': 'database', 'données': 'database', 'bases de données': 'database',
    'tools & technologies': 'tools', 'outils': 'tools',
    'deployment & environment': 'deployment', 'déploiement': 'deployment',
    'soft skills': 'soft-skills',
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

# Add a 'period' (for example '2024 — aujourd’hui') and a 'description' to show them.
EXPERIENCES = [
    {'kind': 'Alternance', 'title': 'Befiana Platform', 'role': 'Développeur web', 'icon': 'briefcase'},
    {'kind': 'Formation', 'title': 'ESTI Antanimena', 'role': 'Licence, deuxième année', 'icon': 'graduation'},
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
