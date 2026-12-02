from django.urls import reverse

SCREEN_DEFINITIONS = [
    ('home', 'Accueil'),
    ('project_list', 'Projets'),
    ('skills', 'Compétences'),
    ('about', 'À propos'),
    ('contact', 'Contact'),
]

PAGE_DESCRIPTIONS = {
    'home': 'Portfolio d’AMBININTSOA Antonio, développeur web à Madagascar.',
    'project_list': 'Les projets web d’Antonio, avec des captures et les liens vers les sites.',
    'skills': 'Les compétences techniques d’AMBININTSOA Antonio.',
    'about': 'Antonio, étudiant à l’ESTI Antanimena et développeur web en alternance chez Befiana Platform.',
    'contact': 'Contacter AMBININTSOA Antonio par e-mail ou via le formulaire.',
}

SKILL_GROUPS = [
    ('Frontend', 'layout', {'html', 'css', 'javascript', 'react'}),
    ('Backend', 'server', {'python', 'django'}),
    ('Bases de données', 'database', {'postgresql'}),
    ('Autres compétences', 'tools', set()),
]

EXPERIENCES = [
    {'kind': 'Formation', 'title': 'ESTI Antanimena', 'role': 'Étudiant en L2'},
    {'kind': 'Alternance', 'title': 'Befiana Platform', 'role': 'Développeur web'},
]


def navigation():
    return [{'key': key, 'label': label, 'url': reverse(key)} for key, label in SCREEN_DEFINITIONS]


def skill_groups(skills):
    groups = [{'name': name, 'icon': icon, 'names': []} for name, icon, _ in SKILL_GROUPS]
    lookup = {name: index for index, (_, _, names) in enumerate(SKILL_GROUPS) for name in names}
    for skill in skills:
        groups[lookup.get(skill.name.casefold(), len(groups) - 1)]['names'].append(skill.name)
    return [group for group in groups if group['names']]
