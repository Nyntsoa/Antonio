from importlib import import_module

from django.db import migrations


def previous():
    return import_module("portfolio_site.migrations.0010_french_skill_labels")


def restore(apps, schema_editor):
    # Undo 0010: English skill groups and names, "Windows" shown again.
    previous().backwards(apps, schema_editor)


def reapply(apps, schema_editor):
    previous().forwards(apps, schema_editor)


class Migration(migrations.Migration):
    dependencies = [("portfolio_site", "0010_french_skill_labels")]
    operations = [migrations.RunPython(restore, reapply)]
