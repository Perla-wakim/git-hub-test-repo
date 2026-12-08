from odoo import fields, models


class ResPartner(models.Model):
    _inherit = 'res.partner'

    phone2 = fields.Char(string='Phone 2')
    email2 = fields.Char(string='Email 2')
