from .models import SiteProfile
from .presentation import navigation

def site_settings(request):
    profile = SiteProfile.objects.first() or SiteProfile()
    return {
        "site_profile": profile, "navigation": navigation(),
        "active_label": "Portfolio", "page_description": profile.seo_description,
        "canonical_url": request.build_absolute_uri(request.path),
    }
