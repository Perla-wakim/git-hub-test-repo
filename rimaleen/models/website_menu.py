from odoo import api, models


class WebsiteMenu(models.Model):
    _inherit = 'website.menu'

    @api.model
    def _rm_setup_menus(self):
        """Put Residential, Commercial and Infrastructure under Projects, on every website."""
        for website in self.env['website'].search([]):
            top = website.menu_id
            menus = top.child_id | top.child_id.child_id
            projects = top.child_id.filtered(
                lambda m: m.page_id.url == '/projects' or m.name == 'Projects')[:1]
            if not projects:
                continue
            entries = [('Residential', '/projects/residential'),
                       ('Commercial', '/projects/commercial'),
                       ('Infrastructure', '/infrastructure')]
            for sequence, (name, url) in enumerate(entries, start=1):
                menu = menus.filtered(lambda m: m.page_id.url == url or m.manual_url == url)[:1]
                values = {'parent_id': projects.id, 'sequence': sequence}
                if menu:
                    menu.write(values)
                else:
                    self.create(dict(values, name=name, url=url, website_id=website.id))
