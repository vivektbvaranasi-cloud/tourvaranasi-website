import { sourceFields } from './enquiry-source-fields.mjs';

export function pdfRequestFields(id, route) {
  return `<label for="${id}-email">Email address (required)</label>
    <input id="${id}-email" name="email" type="email" required autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" pattern=".+@.+[.].+" placeholder="you@example.com" title="Enter an email address such as you@example.com">
    <label for="${id}-requirements">Travel requirements (optional)</label>
    <p id="${id}-hint">In a line or two, tell us when you hope to travel, how many guests are coming and what you’d love to see.</p>
    <textarea id="${id}-requirements" name="requirements" rows="2" maxlength="1000" aria-describedby="${id}-hint"></textarea>
    <p hidden><label>Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label></p>
    ${sourceFields.map(field => `<input type="hidden" name="${field}" value="${field === 'source_page' ? route : ''}">`).join('\n    ')}`;
}
