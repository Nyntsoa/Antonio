from django.db import migrations


SKILLS = (
    ("Frontend Development", ("HTML5", "CSS3", "JavaScript", "React.js", "Bootstrap", "Responsive Design", "UI/UX Design")),
    ("Backend Development", ("Python", "Django", "Django REST Framework", "REST API")),
    ("Database", ("PostgreSQL", "MySQL", "SQLite")),
    ("Tools & Technologies", ("Git", "GitHub", "Visual Studio Code", "npm", "Postman", "Figma")),
    ("Deployment & Environment", ("Vercel", "Render", "Linux", "Windows", "Web Hosting")),
    ("Soft Skills", ("Problem Solving", "Teamwork", "Adaptability", "Autonomy", "Time Management", "Continuous Learning", "Analytical Thinking")),
)
LEGACY_NAMES = {"HTML5": "html", "CSS3": "css", "React.js": "react"}


def populate_skills(apps, schema_editor):
    Skill = apps.get_model("portfolio_site", "Skill")
    skills = Skill.objects.using(schema_editor.connection.alias)
    existing = {}
    for skill in skills.order_by("pk"):
        existing.setdefault(skill.name.casefold(), skill)

    for group, names in SKILLS:
        for order, name in enumerate(names, start=1):
            record = existing.get(name.casefold()) or existing.get(LEGACY_NAMES.get(name))
            values = {"name": name, "group": group, "order": order, "active": True}
            if record is None:
                skills.create(**values)
            else:
                skills.filter(pk=record.pk).update(**values)


class Migration(migrations.Migration):
    dependencies = [("portfolio_site", "0008_hide_demo_copy")]

    operations = [migrations.RunPython(populate_skills, migrations.RunPython.noop)]
