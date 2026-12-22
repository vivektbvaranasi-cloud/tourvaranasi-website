import fs from 'node:fs';
import path from 'node:path';
import { formatTourPrice } from './tour-rate.mjs';
import { sourceFields } from './enquiry-source-fields.mjs';

const durations = ['one-day', 'two-days', 'three-days'];
const start = '<!-- TV_BROCHURE_START -->';
const end = '<!-- TV_BROCHURE_END -->';
const css = '/assets/css/itinerary-download.css';
const script = '/assets/js/itinerary-download.js';
const receipts = [];
const clear = html => html.replace(/<!-- TV_BROCHURE_START -->[\s\S]*?<!-- TV_BROCHURE_END -->/g, '')
  .replace(/<link rel="stylesheet" href="\/assets\/css\/itinerary-download\.css[^"]*">\s*/g, '')
  .replace(/<script defer src="\/assets\/js\/itinerary-download\.js[^"]*"><\/script>\s*/g, '')
  .replace(/<a data-brochure-shortcut href="#itinerary-pdf">Get the PDF<\/a>/g, '');
const withCss = html => html.replace('</head>', `<link rel="stylesheet" href="${css}">\n</head>`);

for (const city of ['Varanasi', 'Ayodhya', 'Lucknow']) {
  for (const [i, duration] of durations.entries()) {
    const days = i + 1;
    const route = `/tours/${city.toLowerCase()}-tour-in-${duration}/`;
    const file = path.join('.', route, 'index.html');
    const id = `${city.toLowerCase()}-${days}-day-itinerary`;
    const pdf = `/downloads/${id}.pdf`;
    const cover = `/assets/images/itinerary-covers/${id}.webp`;
    if (![pdf, cover].every(asset => fs.existsSync('.' + asset))) throw new Error('Missing brochure or cover for ' + route);
    const name = `${days}-day ${city} itinerary`;
    const offer = '₹' + formatTourPrice(route, 2);
    const download = `<a class="tv-pdf-file" href="${pdf}" download="${id}.pdf">Download the PDF</a>`;
    const box = `${start}
<section class="tv-pdf-box" id="itinerary-pdf" aria-labelledby="tv-pdf-title">
  <img class="tv-pdf-cover" src="${cover}" alt="" width="286" height="405" loading="lazy" decoding="async">
  <div class="tv-pdf-intro">
    <h2 id="tv-pdf-title">Get the ${name} &amp; quote</h2>
    <p>Enter your email to download the photo itinerary instantly.</p>
    <p class="tv-pdf-price">PDF quote from ${offer} for two · GST included</p>
  </div>
  <div class="tv-pdf-controls">
    <form name="itinerary-downloads" method="POST" action="/thank-you/#${id}" data-netlify="true" netlify-honeypot="website" data-brochure-request="${city}" data-duration-days="${days}">
      <input type="hidden" name="form-name" value="itinerary-downloads">
      <input type="hidden" name="itinerary" value="${name}">
      ${sourceFields.map(field => `<input type="hidden" name="${field}" value="${field === 'source_page' ? route : ''}">`).join('\n      ')}
      <p hidden><label>Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label></p>
      <label class="tv-pdf-label" for="tv-pdf-email">Email address</label>
      <div class="tv-pdf-fields">
        <input id="tv-pdf-email" name="email" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="you@example.com" required maxlength="254" pattern="[^@\\s]+@[^@\\s]+\\.[^@\\s]+" title="Enter an email address such as you@example.com">
        <button type="submit">Get my PDF</button>
      </div>
      <p class="tv-pdf-privacy">We record your email with this itinerary request. <a href="/privacy-policy/">Privacy policy</a></p>
    </form>
    <p class="tv-pdf-status" role="status" aria-live="polite"></p>
    <div class="tv-pdf-result" hidden>${download}</div>
  </div>
</section>
${end}`;
    let html = clear(fs.readFileSync(file, 'utf8'));
    const headingEnd = html.indexOf('</h1>');
    const position = html.indexOf('<section', headingEnd);
    const priceLink = '<a href="#tour-price">View price details</a>';
    if (headingEnd < 0 || position < 0 || !html.includes(priceLink)) throw new Error('Missing tour page anchor on ' + route);
    html = html.slice(0, position) + box + html.slice(position);
    html = html.replace(priceLink, priceLink + '<a data-brochure-shortcut href="#itinerary-pdf">Get the PDF</a>');
    html = withCss(html).replace('</body>', `<script defer src="${script}"></script>\n</body>`);
    fs.writeFileSync(file, html);
    receipts.push(`<section class="tv-pdf-receipt" id="${id}"><h2>Your ${name} is ready</h2><p>Save the photo itinerary and starting quote for two guests.</p>${download}</section>`);
  }
}
// Native form submissions land here with the matching fragment, including when JavaScript is off.
const thanks = 'thank-you/index.html';
let html = clear(fs.readFileSync(thanks, 'utf8'));
if (!/<main class="thankyou"[^>]*>/.test(html)) throw new Error('Missing thank-you page layout');
html = html.replace(/<main class="thankyou"[^>]*>/, tag => tag + start + receipts.join('\n') + end);
fs.writeFileSync(thanks, withCss(html));

// Finish the itinerary pages after all forms and pricing are present. Both CI and
// production run this step immediately before fingerprinting the static assets.
await import('./guide-discovery.mjs');
await import('./guest-stories.mjs');
await import('./seasonal-search.mjs');
await import('./tour-planner.mjs');
await import('./home-photos.mjs');
await import('./photo-directories.mjs');
await import('./story-photos.mjs');
await import('./connect-routes.mjs');
