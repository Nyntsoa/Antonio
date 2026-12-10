from smtplib import SMTPException
from unittest.mock import patch

from django.core.cache import cache
from django.core import mail
from django.test import TestCase, override_settings
from django.urls import reverse
from .models import Category, ContactMessage, Project, Service

class PortfolioPagesTests(TestCase):
    def setUp(self):
        self.category, _ = Category.objects.get_or_create(
            slug="site-vitrine", defaults={"name": "Site vitrine"},
        )
        self.published = Project.objects.create(
            title="Projet publié", slug="projet-publie", category=self.category,
            summary="Un exemple publié.", status=Project.Status.PUBLISHED,
        )
        self.draft = Project.objects.create(
            title="Projet brouillon", slug="projet-brouillon", category=self.category,
            summary="Un exemple privé.", status=Project.Status.DRAFT,
        )

    def test_main_pages_render(self):
        for name in ("home", "project_list", "contact", "legal"):
            with self.subTest(page=name):
                self.assertEqual(self.client.get(reverse(name)).status_code, 200)
        self.assertEqual(self.client.get(reverse("project_detail", args=[self.published.slug])).status_code, 200)
        self.assertRedirects(self.client.get(reverse("services")), reverse("contact"))
        Service.objects.create(title="Un service renseigné", description="Une offre renseignée.", active=True)
        self.assertContains(self.client.get(reverse("services")), "Un service renseigné")

    def test_sitemap_contains_published_projects_only(self):
        response = self.client.get(reverse("django.contrib.sitemaps.views.sitemap"))
        self.assertContains(response, self.published.get_absolute_url())
        self.assertNotContains(response, self.draft.get_absolute_url())

    def test_drafts_and_demos_are_not_visible(self):
        demo = Project.objects.create(
            title="Démo publiée", slug="demo-publiee", category=self.category,
            summary="Un exemple fictif.", status=Project.Status.PUBLISHED, demo_label="Projet de démonstration",
        )
        self.assertContains(self.client.get(reverse("project_list")), "Projet publié")
        for hidden in (self.draft, demo):
            self.assertNotContains(self.client.get(reverse("project_list")), hidden.title)
            self.assertNotContains(self.client.get(reverse("home")), hidden.title)
            self.assertNotContains(self.client.get("/sitemap.xml"), hidden.get_absolute_url())
            self.assertEqual(self.client.get(hidden.get_absolute_url()).status_code, 404)

    @override_settings(DEBUG=False)
    def test_custom_404_page(self):
        response = self.client.get("/page-inconnue/")
        self.assertEqual(response.status_code, 404)
        self.assertContains(response, "Cette page", status_code=404)

    def test_category_filter_shows_matching_projects(self):
        response = self.client.get(reverse("project_list"), {"category": self.category.slug})
        self.assertContains(response, "Projet publié")
        self.assertNotContains(response, "Projet brouillon")

    def test_contact_valid_and_invalid_submissions(self):
        url = reverse("contact_submit")
        valid = {"name": "Samira", "email": "samira@example.com", "subject": "Un projet web", "message": "Bonjour, je souhaite échanger au sujet de mon site web."}
        response = self.client.post(url, valid)
        self.assertRedirects(response, reverse("contact"))
        self.assertEqual(ContactMessage.objects.count(), 1)
        invalid = {**valid, "email": "pas-une-adresse", "message": "Court"}
        response = self.client.post(url, invalid)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(ContactMessage.objects.count(), 1)

    def test_contact_honeypot_is_rejected(self):
        response = self.client.post(reverse("contact_submit"), {
            "name": "Bot", "email": "bot@example.com", "subject": "Spam",
            "message": "Message assez long pour satisfaire la validation.", "website": "spam.example",
        })
        self.assertEqual(response.status_code, 400)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_only_the_contact_screen_is_private(self):
        for name in ("home", "project_list", "contact"):
            with self.subTest(screen=name):
                response = self.client.get(reverse(name))
                self.assertContains(response, f'data-active-screen="{name}"')
                if name == 'contact':
                    self.assertIn("private", response.headers["Cache-Control"])
                    self.assertContains(response, 'name="csrfmiddlewaretoken"')
                else:
                    # Shared at the edge, so it must hold nothing tied to one visitor.
                    self.assertIn("public", response.headers["Cache-Control"])
                    self.assertIn("s-maxage", response.headers["Cache-Control"])
                    self.assertNotContains(response, 'data-contact-form')
                    self.assertNotContains(response, 'csrfmiddlewaretoken')
                    self.assertFalse(response.cookies)
                    self.assertNotIn("Cookie", response.headers.get("Vary", ""))

    def test_home_combines_the_three_sections_without_joining_the_catalogue(self):
        home = self.client.get(reverse('home'))
        anchors = ('home', 'about', 'experience', 'skills')
        positions = [home.content.index(f'id="{anchor}"'.encode()) for anchor in anchors]
        self.assertEqual(positions, sorted(positions))
        self.assertContains(home, 'home-journey.js')
        self.assertContains(home, 'scroll-scrub.js')
        self.assertContains(home, 'data-scrub="exit"')
        self.assertContains(home, '<span class="scrub-line">À propos</span>', html=False)
        projects = self.client.get(reverse('project_list'))
        self.assertContains(projects, 'data-project-card')
        self.assertNotContains(projects, 'class="concept-art')
        self.assertNotContains(projects, 'id="home"')
        self.assertNotContains(projects, 'home-journey.js')
        self.assertContains(projects, 'scroll-scrub.js')
        self.assertContains(projects, 'data-scrub="enter pass"')

    def test_project_is_an_independent_case_study(self):
        self.published.design_notes = 'Une identité contrastée.'
        self.published.challenges = 'Un retour technique documenté.'
        self.published.solutions = 'Une solution renseignée par Antonio.'
        self.published.save()
        response = self.client.get(self.published.get_absolute_url())
        for text in ('Une identité contrastée.', 'Un retour technique documenté.', 'Une solution renseignée par Antonio.', 'id="bilan"'):
            self.assertContains(response, text)
        for section in ('galerie', 'presentation', 'developpement'):
            self.assertNotContains(response, f'id="{section}"')
            self.assertNotContains(response, f'href="#{section}"')
        self.assertContains(self.client.get('/projets/tsarakaly/'), 'id="galerie"')
        self.assertNotContains(response, 'id="project-dialog"')
        self.assertNotContains(response, self.draft.get_absolute_url())
        self.assertTrue(self.published.get_absolute_url().startswith('/projets/'))

    def test_retired_collections_redirect(self):
        for url in ('/explorations/', '/explorations/mora/', '/matieres/', '/matieres/orbite/', '/interfaces/', '/interfaces/focus/'):
            with self.subTest(url=url):
                self.assertRedirects(self.client.get(url), reverse('project_list'), status_code=301)
                self.assertNotContains(self.client.get('/sitemap.xml'), url)
        self.assertRedirects(self.client.get('/photographie/'), reverse('home') + '#portrait', status_code=301)
        self.assertContains(self.client.get(reverse('home')), 'id="portrait"')

    def test_legacy_urls_redirect_to_canonical_pages(self):
        self.assertRedirects(self.client.get('/realisations/'), reverse('project_list'), status_code=301)
        self.assertRedirects(self.client.get('/realisations/projet-publie/'), self.published.get_absolute_url(), status_code=301)
        self.assertRedirects(self.client.get(reverse('experience')), reverse('home') + '#experience', status_code=301)
        self.assertRedirects(self.client.get(reverse('about')), reverse('home') + '#about', status_code=301)
        self.assertRedirects(self.client.get(reverse('skills')), reverse('home') + '#skills', status_code=301)
        sitemap = self.client.get('/sitemap.xml')
        self.assertNotContains(sitemap, '/a-propos/')
        self.assertNotContains(sitemap, '/competences/')

    def test_page_metadata_and_search_follow_routes(self):
        response = self.client.get(reverse('home'))
        self.assertContains(response, '<link rel="canonical" href="http://testserver/">')
        self.assertContains(response, 'href="/#skills" data-home-anchor="skills"')
        self.assertContains(response, 'href="/#skills" data-search-result')
        self.assertNotContains(response, 'href="/interfaces/focus/"')
        self.assertContains(response, f'href="{self.published.get_absolute_url()}" data-search-result')
        self.assertNotContains(response, self.draft.get_absolute_url())

    def test_old_fragment_query_still_opens_full_page_and_excludes_drafts(self):
        response = self.client.get(self.published.get_absolute_url(), {"fragment": "1"})
        self.assertContains(response, 'class="project-detail ')
        self.assertContains(response, '<html')
        self.assertEqual(self.client.get(self.draft.get_absolute_url(), {"fragment": "1"}).status_code, 404)

    @override_settings(CONTACT_NOTIFY_EMAIL="antonyntsoa@gmail.com")
    def test_contact_json_validation_and_delivery(self):
        url = reverse("contact_submit")
        response = self.client.post(url, {"name": "Test"}, HTTP_ACCEPT="application/json")
        self.assertEqual(response.status_code, 400)
        self.assertIn("email", response.json()["errors"])
        self.assertEqual(ContactMessage.objects.count(), 0)
        response = self.client.post(url, {
            "name": "Samira", "email": "samira@example.com", "subject": "Projet web",
            "message": "Bonjour, je souhaite discuter de mon prochain projet web.",
        }, HTTP_ACCEPT="application/json")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["ok"])
        self.assertEqual(ContactMessage.objects.count(), 1)
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, ["antonyntsoa@gmail.com"])
        self.assertEqual(mail.outbox[0].reply_to, ["samira@example.com"])
        self.assertIn("transmis", response.json()["message"])

    @override_settings(CONTACT_NOTIFY_EMAIL="antonyntsoa@gmail.com")
    def test_contact_saves_message_when_smtp_fails(self):
        with patch("portfolio_site.views.EmailMessage.send", side_effect=SMTPException), self.assertLogs("portfolio_site.views", level="WARNING"):
            response = self.client.post(reverse("contact_submit"), {
                "name": "Samira", "email": "samira@example.com", "subject": "Projet web",
                "message": "Bonjour, je souhaite discuter de mon prochain projet web.",
            }, HTTP_ACCEPT="application/json")
        self.assertEqual(response.status_code, 200)
        self.assertIn("enregistré", response.json()["message"])
        self.assertEqual(ContactMessage.objects.count(), 1)

    def test_contact_json_rate_limit_and_honeypot(self):
        url = reverse("contact_submit")
        response = self.client.post(url, {"website": "spam.example"}, HTTP_ACCEPT="application/json")
        self.assertEqual(response.status_code, 400)
        self.assertIn("website", response.json()["errors"])
        cache.set("contact-rate:127.0.0.1", 5, 60)
        response = self.client.post(url, {}, HTTP_ACCEPT="application/json")
        self.assertEqual(response.status_code, 429)
        self.assertEqual(response.headers["Retry-After"], "3600")
        self.assertFalse(response.json()["ok"])
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_contact_rate_limit_preserves_form_without_javascript(self):
        cache.set("contact-rate:127.0.0.1", 5, 60)
        message = "Bonjour, je souhaite conserver ce message."
        response = self.client.post(reverse("contact_submit"), {
            "name": "Samira", "email": "samira@example.com", "subject": "Projet à discuter", "message": message,
        })
        self.assertContains(response, message, status_code=429)
        self.assertContains(response, "Trop de tentatives", status_code=429)
        self.assertEqual(response.headers["Retry-After"], "3600")
        self.assertEqual(ContactMessage.objects.count(), 0)

    def tearDown(self):
        cache.clear()
