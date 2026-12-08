import re

from odoo import api, fields, models, _
from odoo.exceptions import ValidationError


class ResPartner(models.Model):
    _inherit = 'res.partner'

    email2 = fields.Char(string='Email 2')
    phone2 = fields.Char(string='Phone 2')

    _contact_phone_fields = ('phone', 'phone2')
    _contact_email_fields = ('email', 'email2')

    @api.model
    def _contact_phone_key(self, value):
        return re.sub(r'\s+', '', value or '')

    @api.model
    def _contact_email_key(self, value):
        return (value or '').strip().lower()

    @api.model
    def _format_contact_phone(self, value):
        if not value or not value.strip():
            return False
        number = self._contact_phone_key(value)
        match = re.fullmatch(r'\+961([0-9]{2})([0-9]{3})([0-9]{3})', number)
        if not match:
            raise ValidationError(_(
                'Phone number must start with +961 followed by 8 digits. '
                'Example: +961 01 234 567.'
            ))
        return '+961 ' + ' '.join(match.groups())

    @api.model
    def _format_contact_email(self, value):
        email = self._contact_email_key(value)
        if not email:
            return False
        if not re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+', email):
            raise ValidationError(_('Enter a valid email address.'))
        return email

    @api.onchange('phone', 'phone2')
    def _onchange_format_contact_phones(self):
        for partner in self:
            for name in self._contact_phone_fields:
                value = partner[name]
                if value:
                    try:
                        partner[name] = self._format_contact_phone(value)
                    except ValidationError:
                        # Leave invalid input visible; saving will reject it.
                        pass

    @api.onchange('email', 'email2')
    def _onchange_format_contact_emails(self):
        for partner in self:
            for name in self._contact_email_fields:
                if partner[name]:
                    partner[name] = self._contact_email_key(partner[name])

    @api.model
    def _normalize_contact_values(self, vals):
        vals = dict(vals)
        # Odoo demo fixtures may contain international contact details.
        if self.env.context.get('install_demo'):
            return vals
        for name in self._contact_phone_fields:
            if name in vals:
                vals[name] = self._format_contact_phone(vals[name])
        for name in self._contact_email_fields:
            if name in vals:
                vals[name] = self._format_contact_email(vals[name])
        return vals

    @api.model_create_multi
    def create(self, vals_list):
        return super().create([
            self._normalize_contact_values(vals) for vals in vals_list
        ])

    def write(self, vals):
        return super().write(self._normalize_contact_values(vals))

    @api.constrains('phone', 'phone2', 'email', 'email2')
    def _check_contact_values(self):
        # Do not reject built-in demo records during installation.
        if self.env.context.get('install_demo'):
            return
        # Include archived contacts and contacts hidden by record rules.
        partners = self.sudo().with_context(active_test=False)
        for partner in self:
            phones = set()
            emails = set()
            for name in self._contact_phone_fields:
                if partner[name]:
                    self._format_contact_phone(partner[name])
                    phones.add(self._contact_phone_key(partner[name]))
            for name in self._contact_email_fields:
                if partner[name]:
                    self._format_contact_email(partner[name])
                    emails.add(self._contact_email_key(partner[name]))
            if not phones and not emails:
                continue
            # Compare normalized values, including previously unformatted records.
            others = partners.search([('id', '!=', partner.id)])
            for other in others:
                for name in self._contact_phone_fields:
                    if other[name] and self._contact_phone_key(other[name]) in phones:
                        raise ValidationError(_(
                            'This phone number is already assigned to another contact.'
                        ))
                for name in self._contact_email_fields:
                    if other[name] and self._contact_email_key(other[name]) in emails:
                        raise ValidationError(_(
                            'This email address is already assigned to another contact.'
                        ))
