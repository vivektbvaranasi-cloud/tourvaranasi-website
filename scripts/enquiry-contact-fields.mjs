// Netlify uses these same field names for native and JavaScript submissions.
export function enquiryContactFields(id) {
  return `<div><label for="${id}-email">Email address (required)</label><input id="${id}-email" name="email" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="you@example.com" pattern=".+@.+[.].+" title="Enter an email address such as you@example.com" required></div>
<div><label for="${id}-phone">WhatsApp number (optional)</label><input id="${id}-phone" name="phone" type="tel" autocomplete="tel" placeholder="Include country code"></div>`;
}
