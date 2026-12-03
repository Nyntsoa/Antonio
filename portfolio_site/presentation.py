from django.urls import reverse

SCREEN_DEFINITIONS = [
    ('home', 'Accueil'),
    ('project_list', 'Projets'),
    ('skills', 'Compétences'),
    ('about', 'À propos'),
    ('contact', 'Contact'),
]

PAGE_DESCRIPTIONS = {
    'home': 'AMBININTSOA Antonio, développeur web à Madagascar. Découvrez ses sites vitrines et plateformes web, pensés pour le mobile et l’ordinateur.',
    'project_list': 'Découvrez les réalisations web d’Antonio dans la restauration, le commerce en ligne et le tourisme, avec les fonctionnalités et les captures des sites.',
    'skills': 'Les technologies utilisées par AMBININTSOA Antonio pour le développement web, du frontend au backend et aux bases de données.',
    'about': 'Le parcours d’AMBININTSOA Antonio, développeur web en alternance chez Befiana Platform et étudiant à l’ESTI Antanimena.',
    'contact': 'Contactez AMBININTSOA Antonio pour discuter d’un projet web, proposer une collaboration ou poser une question sur ses réalisations.',
}

SKILL_GROUPS = [
    ('Frontend', 'layout', {'html', 'css', 'javascript', 'react'}),
    ('Backend', 'server', {'python', 'django'}),
    ('Bases de données', 'database', {'postgresql'}),
    ('Autres compétences', 'tools', set()),
]

EXPERIENCES = [
    {'kind': 'Formation', 'title': 'ESTI Antanimena', 'role': 'Deuxième année de licence'},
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
