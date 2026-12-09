from django.db import migrations


GROUPS = {
    "Frontend Development": "Développement front-end",
    "Backend Development": "Développement back-end",
    "Database": "Bases de données",
    "Tools & Technologies": "Outils et méthodes",
    "Deployment & Environment": "Déploiement et environnement",
    "Soft Skills": "Savoir-être",
}
NAMES = {
    "Responsive Design": "Responsive design",
    "UI/UX Design": "Design UI/UX",
    "REST API": "API REST",
    "Web Hosting": "Hébergement web",
    "Problem Solving": "Résolution de problèmes",
    "Teamwork": "Travail en équipe",
    "Adaptability": "Adaptabilité",
    "Autonomy": "Autonomie",
    "Time Management": "Gestion du temps",
    "Continuous Learning": "Apprentissage continu",
    "Analytical Thinking": "Esprit d’analyse",
}
HIDDEN = ("Windows",)


def translate(apps, schema_editor, groups, names, active):
    skills = apps.get_model("portfolio_site", "Skill").objects.using(schema_editor.connection.alias)
    for old, new in groups.items():
        skills.filter(group=old).update(group=new)
    for old, new in names.items():
        skills.filter(name=old).update(name=new)
    skills.filter(name__in=HIDDEN).update(active=active)


def forwards(apps, schema_editor):
    translate(apps, schema_editor, GROUPS, NAMES, False)


def backwards(apps, schema_editor):
    reverse = lambda mapping: {new: old for old, new in mapping.items()}
    translate(apps, schema_editor, reverse(GROUPS), reverse(NAMES), True)


class Migration(migrations.Migration):
    dependencies = [("portfolio_site", "0009_populate_portfolio_skills")]
    operations = [migrations.RunPython(forwards, backwards)]
