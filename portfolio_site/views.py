import logging

from django.conf import settings
from django.contrib import messages
from django.core.cache import cache
from django.core.mail import EmailMessage
from django.http import HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.views.decorators.cache import cache_control
from django.views.decorators.http import require_POST
from .forms import ContactForm
from .models import Project, Service, Skill, SiteProfile
from .presentation import EXPERIENCES, PAGE_DESCRIPTIONS, QUALITY_MEASURED, SCREEN_LABELS, home_section_url, project_wall, skill_groups
from .project_cases import case_content

logger = logging.getLogger(__name__)

def public_page_cache(view):
    """Cache public portfolio pages briefly in browsers and longer at the edge."""
    return cache_control(
        public=True,
        max_age=60,
        s_maxage=300,
        stale_while_revalidate=3600,
    )(view)

def render_portfolio(request, screen="home", *, form=None, project=None, status=200):
    context = {
        "active_screen": screen, "active_label": SCREEN_LABELS[screen],
        "page_description": PAGE_DESCRIPTIONS[screen],
        "project": project,
        "screen_template": f"portfolio_site/pages/{screen}.html",
    }
    if project:
        projects = list(Project.objects.public().for_navigation())
        index = next((i for i, item in enumerate(projects) if item.pk == project.pk), None)
        context.update(case_content(project))
        context.update({
            "screen_template": "portfolio_site/pages/project_detail.html",
            "page_title": project.seo_title or project.title,
            "page_description": project.seo_description or project.summary,
        })
        if index is not None and len(projects) > 1:
            context["previous_project"] = projects[index - 1]
            context["next_project"] = projects[(index + 1) % len(projects)]
    elif screen == "project_list":
        all_projects = list(Project.objects.public().select_related("category"))
        selected = request.GET.get("category", "")
        context.update({
            "selected_category": selected,
            "projects": [item for item in all_projects if not selected or item.category.slug == selected],
            "categories": sorted({item.category for item in all_projects}, key=lambda category: (category.order, category.name)),
        })
    elif screen == "home":
        projects = Project.objects.public().select_related("category")
        context["featured_projects"] = list(projects.filter(featured=True)[:2]) or list(projects[:2])
        public_projects = list(projects)
        context["project_count"] = len(public_projects)
        context["hero_wall"] = project_wall(public_projects)
        groups = skill_groups(Skill.objects.filter(active=True))
        context["skill_groups"] = groups
        # A few primary skills that have a brand icon, previewed in the hero's skills link.
        context["hero_skills"] = [
            skill for group in groups for skill in group["skills"] if skill["primary"] and skill["icon"]
        ][:4]
        context["experiences"] = EXPERIENCES
        # À propos: figures computed from the content, so they stay true as it changes.
        live_projects = [project for project in public_projects if project.live_url]
        context.update({
            "live_projects": live_projects,
            "live_categories": sorted({project.category for project in live_projects}, key=lambda category: (category.order, category.name)),
            "skill_count": sum(len(group["skills"]) for group in groups),
            "domain_count": len(groups),
            "quality_measured": QUALITY_MEASURED,
        })
    elif screen == "contact":
        context["form"] = form if form is not None else ContactForm()
    response = render(request, "portfolio_site/desktop.html", context, status=status)
    if screen == "contact" or status != 200:
        # The contact form carries a CSRF token and session messages: never shared.
        response["Cache-Control"] = "private, no-cache"
    else:
        # The other pages are the same for every visitor: the CDN serves them, so most visits
        # skip the Python function and the database (same policy as public_page_cache).
        response["Cache-Control"] = "public, max-age=60, s-maxage=300, stale-while-revalidate=3600"
    return response


def home(request):
    return render_portfolio(request)

def about(request):
    return redirect(home_section_url("about"), permanent=True)


def skills(request):
    return redirect(home_section_url("skills"), permanent=True)


def experience(request):
    return redirect(home_section_url("experience"), permanent=True)

def project_list(request):
    return render_portfolio(request, "project_list")

def project_detail(request, slug):
    project = get_object_or_404(Project.objects.public().select_related("category").prefetch_related("images"), slug=slug)
    return render_portfolio(request, "project_list", project=project)


def legacy_projects(request, slug=None):
    target = reverse('project_detail', kwargs={'slug': slug}) if slug else reverse('project_list')
    if request.GET.get('category') and not slug:
        from urllib.parse import urlencode
        target += '?' + urlencode({'category': request.GET['category']})
    return redirect(target, permanent=True)


def legacy_creative(request, slug=None):
    return redirect("project_list", permanent=True)


def photography(request):
    return redirect(home_section_url("portrait"), permanent=True)

@public_page_cache
def services(request):
    active_services = list(Service.objects.filter(active=True))
    if not active_services:
        return redirect("contact")
    return render(request, "portfolio_site/services.html", {"services": active_services})

def contact(request):
    return render_portfolio(request, "contact")

@require_POST
def contact_submit(request):
    form = ContactForm(request.POST)
    wants_json = "application/json" in request.headers.get("Accept", "")
    ip = request.META.get("REMOTE_ADDR", "unknown")
    key = f"contact-rate:{ip}"
    attempts = cache.get(key, 0)
    if attempts >= 5:
        feedback = "Trop de tentatives. Réessayez dans une heure."
        if wants_json:
            response = JsonResponse({"ok": False, "message": feedback}, status=429)
        else:
            messages.error(request, feedback)
            response = render_portfolio(request, "contact", form=form, status=429)
        response["Retry-After"] = "3600"
        return response
    cache.set(key, attempts + 1, 3600)
    if form.is_valid():
        message = form.save()
        recipient = settings.CONTACT_NOTIFY_EMAIL
        if not recipient:
            profile = SiteProfile.objects.first()
            recipient = profile.email if profile else ""

        feedback = "Merci, votre message a bien été enregistré."
        if recipient and settings.EMAIL_BACKEND != "django.core.mail.backends.console.EmailBackend":
            body = f"De : {message.name} <{message.email}>\n\n{message.message}"
            subject = " ".join(message.subject.splitlines())
            notification = EmailMessage(
                subject=f"Portfolio — {subject}",
                body=body,
                from_email=settings.DEFAULT_FROM_EMAIL,
                to=[recipient],
                reply_to=[message.email],
            )
            try:
                if notification.send():
                    feedback = "Merci, votre message a bien été transmis."
                else:
                    logger.warning("Contact notification was not sent for message %s", message.pk)
            except OSError as error:
                logger.warning("Contact notification failed for message %s (%s)", message.pk, type(error).__name__)
        if wants_json:
            return JsonResponse({"ok": True, "message": feedback})
        messages.success(request, feedback)
        return redirect("contact")
    if wants_json:
        return JsonResponse({"ok": False, "errors": form.errors.get_json_data()}, status=400)
    return render_portfolio(request, "contact", form=form, status=400)

@public_page_cache
def legal(request):
    return render(request, "portfolio_site/legal.html")

@cache_control(public=True, max_age=0, s_maxage=86400, stale_while_revalidate=86400)
def robots_txt(request):
    return HttpResponse("User-agent: *\nAllow: /\nSitemap: https://" + request.get_host() + "/sitemap.xml\n", content_type="text/plain")

def custom_404(request, exception):
    return render(request, "404.html", status=404)
