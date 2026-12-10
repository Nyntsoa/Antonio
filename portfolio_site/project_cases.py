PROJECT_CAPTURE_SLUGS = {'tsarakaly', 'mada-market', 'gilasy', 'vakansy-mada'}


def case_content(project):
    captures = []
    if project.slug in PROJECT_CAPTURE_SLUGS:
        captures = [
            {'path': f'portfolio_site/images/projects/{project.slug}-detail.webp',
             'small': f'portfolio_site/images/projects/{project.slug}-detail-720.webp',
             'caption': 'Détail du site sur ordinateur', 'kind': 'desktop', 'width': 1440, 'height': 1000},
            {'path': f'portfolio_site/images/projects/{project.slug}-mobile.webp',
             'caption': 'Accueil sur mobile', 'kind': 'mobile', 'width': 390, 'height': 844},
        ]
    return {'case_captures': captures}
