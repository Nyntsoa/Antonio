from django.db import migrations


DEMO_INTRO = (
    "Passionné par le développement web et les nouvelles technologies, je conçois des sites web "
    "modernes, responsives et fonctionnels. J’aime transformer les idées en solutions numériques "
    "utiles, avec une attention particulière portée au design, à l’expérience utilisateur et à la qualité "
    "du code. Je cherche continuellement à développer mes compétences et à relever de nouveaux défis techniques."
)
DEMO_SERVICES = [
    ("Sites vitrines", "Un site clair et responsive pour présenter votre activité, vos services et vos coordonnées."),
    ("Applications web", "Des outils web adaptés à vos besoins, avec une logique serveur robuste."),
    ("Intégration front-end", "Intégration de maquettes en HTML, CSS et JavaScript, avec attention portée à l’accessibilité."),
    ("Maintenance et amélioration", "Corrections, évolutions et entretien de sites web existants."),
]


def hide_demo_copy(apps, schema_editor):
    database = schema_editor.connection.alias
    profiles = apps.get_model("portfolio_site", "SiteProfile").objects.using(database)
    profiles.filter(intro=DEMO_INTRO).update(intro="")
    profiles.filter(
        seo_description="Développeur web à Madagascar. Je conçois des sites modernes, responsives et fonctionnels.",
    ).update(seo_description="")

    services = apps.get_model("portfolio_site", "Service").objects.using(database)
    for title, description in DEMO_SERVICES:
        services.filter(title=title, description=description).update(active=False)


class Migration(migrations.Migration):
    dependencies = [("portfolio_site", "0007_project_case_details")]
    operations = [migrations.RunPython(hide_demo_copy, migrations.RunPython.noop)]
