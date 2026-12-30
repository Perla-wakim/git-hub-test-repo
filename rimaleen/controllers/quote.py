import re

from odoo.exceptions import ValidationError

from odoo.addons.website.controllers.form import WebsiteForm

# field name in the form: (shortest, longest, pattern or None).  0 = may be left empty.
RULES = {
    'contact_name': (2, 100, r'[^0-9@]+'),
    'email_from': (5, 120, r'[^@\s]+@[^@\s]+\.[^@\s]{2,}'),
    'phone': (7, 20, r'\+?[0-9 ()\-]+'),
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
        if pattern == RULES['phone'][2] and sum(c.isdigit() for c in value) < 7:
            return False
        return not pattern or bool(re.fullmatch(pattern, value))
