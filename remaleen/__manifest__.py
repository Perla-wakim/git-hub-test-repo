{
    'name': 'Remaleen Website',
    'summary': 'Extra website pages for Remaleen Nigeria',
    'version': '1.0.1',
    'category': 'Website',
    'license': 'LGPL-3',
    'depends': ['website'],
    'data': [
        'views/pages.xml',
        'views/menu.xml',
    ],
    'assets': {
        'web.assets_frontend': [
            'remaleen/static/src/scss/style.scss',
        ],
    },
    'installable': True,
}