from .models import Project, SiteProfile
from .presentation import navigation

def site_settings(request):
    profile = SiteProfile.objects.first() or SiteProfile()
    projects = getattr(request, "portfolio_projects", None)
    if projects is None:
        projects = Project.objects.public().select_related("category")
    return {
        "site_profile": profile, "navigation": navigation(),
        "active_label": "Portfolio", "page_description": profile.seo_description,
        "search_projects": projects,
        "canonical_url": request.build_absolute_uri(request.path),
    }
