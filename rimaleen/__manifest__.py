{
    'name': 'Rimaleen Website',
    'summary': 'Website pages for Rimaleen Nigeria Limited',
    'version': '1.0.0',
    'author': 'Rimaleen Nigeria Limited',
    'category': 'Website',
    'license': 'LGPL-3',
    'depends': ['website'],
    'data': [
        'views/home.xml',
        'views/about.xml',
        'views/services.xml',
        'views/why_us.xml',
        'views/projects.xml',
        'views/gallery.xml',
        'views/contact.xml',
        'views/menu.xml',
    ],
    'assets': {
        'web.assets_frontend': [
            'rimaleen/static/src/scss/style.scss',
            'rimaleen/static/src/js/waves.js',
            'rimaleen/static/src/js/fade.js',
            'rimaleen/static/src/js/building.js',
        ],
    },
    'installable': True,
    'application': True,
}
