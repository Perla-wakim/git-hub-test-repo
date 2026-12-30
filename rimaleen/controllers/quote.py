import re

from odoo.exceptions import ValidationError

from odoo.addons.website.controllers.form import WebsiteForm

# every country calling code (+1, +20, +211 ... +998)
COUNTRY_CODE = r'(1|7|2[07]|2[1-689][0-9]|3[0-469]|3[578][0-9]|4[013-9]|42[0-9]|5[1-8]|5[09][0-9]|6[0-6]|6[7-9][0-9]|8[1246]|8[0578][0-9]|9[0-58]|9[67][0-9]|99[1-8])'

# field name in the form: (shortest, longest, pattern or None).  0 = may be left empty.
RULES = {
    'contact_name': (2, 100, r'[^0-9@]+'),
    'email_from': (5, 120, r'[^@\s]+@[^@\s]+\.[^@\s]{2,}'),
    'phone': (8, 20, r'\+' + COUNTRY_CODE + r'[0-9 ()\-]+'),
    'Project type': (1, 20, r'Building|Road|Renovation|Other'),
    'Location': (2, 100, None),
    'Approximate size': (1, 60, None),
    'Budget': (0, 60, None),
    'description': (10, 2000, None),
}


# the Contact form: phone may be left empty, and there is a subject
CONTACT_RULES = {
    'contact_name': RULES['contact_name'],
    'email_from': RULES['email_from'],
    'phone': (0,) + RULES['phone'][1:],
    'name': (2, 150, None),
    'description': RULES['description'],
}


class QuoteForm(WebsiteForm):
    """The same checks as in the browser, repeated on the server for both forms."""

    def extract_data(self, model_sudo, values):
        if model_sudo.model == 'crm.lead':
            rules = RULES if values.get('name') == 'Quote request' else CONTACT_RULES
            wrong = [name for name, rule in rules.items() if not self._quote_ok(values.get(name), *rule)]
            if wrong:
                raise ValidationError(wrong)
        return super().extract_data(model_sudo, values)

    def _quote_ok(self, value, shortest, longest, pattern):
        value = (value or '').strip()
        if not value:
            return shortest == 0
        if not shortest <= len(value) <= longest:
            return False
        if pattern == RULES['phone'][2] and sum(c.isdigit() for c in value) < 8:
            return False
        return not pattern or bool(re.fullmatch(pattern, value))
