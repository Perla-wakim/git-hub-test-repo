from odoo import fields, models


class ResPartner(models.Model):
    _inherit = 'res.partner'

    email2 = fields.Char(string='Email 2')
    phone2 = fields.Char(string='Phone 2')
