import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { pdfRequestFields } from './pdf-request-fields.mjs';

const catalogue = JSON.parse(readFileSync('scripts/tour-pricing.json', 'utf8'));
assert.ok(catalogue.gstIncluded && catalogue.currency === 'INR');
const price = n => '₹' + n.toLocaleString('en-IN');
function rate(url, session = false) {
  const item = catalogue.items.find(item => item.url === url);
  assert.ok(item && Number.isSafeInteger(item.price) && item.price > 0, 'Check starting price for ' + url);
  assert.equal(item.unit, session ? 'per private session' : 'per person');
  assert.equal(item.minimumGuests, session ? null : 2);
  return item.price;
}

const lengths = [
  ['one-day', 'Dawn to dusk', 'Sunrise, Kashi Vishwanath, Sarnath and evening Aarti in one full day.', 'varanasi-sunrise-boat-homepage.jpg'],
  ['two-days', 'First visit', 'Arrive for Aarti. Spend tomorrow on the river, in the lanes and at Sarnath.', 'aarti-3.jpg'],
  ['three-days', 'Slower pace', 'Give the old city a full day and save a separate morning for Sarnath.', 'sarnath-dhamek.jpg']
];
const choices = lengths.map(([path, pace, description, image], index) => {
  const days = index + 1, url = '/tours/varanasi-tour-in-' + path + '/', amount = rate(url);
  assert.ok(existsSync('assets/images/user/' + image), 'Missing comparison photograph ' + image);
  return `<div class="bp-option">
  <label>
    <img alt="" src="/assets/images/user/${image}" width="480" height="185" loading="lazy" decoding="async">
    <span class="bp-heading"><input type="radio" name="bp-length" value="${days}" data-price="${amount}" data-url="${url}" ${days === 2 ? 'checked' : ''}>
      <strong>${days} day${days > 1 ? 's' : ''}</strong><span>${pace}</span></span>
    <span class="bp-copy">${description}</span>
    <span class="bp-rate">From ${price(amount)} <small>per person</small></span>
  </label>
  <a href="${url}">View ${days}-day itinerary ↗</a>
</div>`;
}).join('\n');

const extras = [
  ['silk', 'banarasi-silk-weaving', 'Banarasi silk weaving'],
  ['food', 'varanasi-food-walk', 'Vegetarian food walk'],
  ['music', 'classical-music-varanasi', 'Private classical music', true],
  ['kathak', 'private-kathak-experience', 'Private Kathak', true]
].map(([key, slug, title, session]) => {
  const amount = rate('/experiences/' + slug + '/', session);
  return `<option value="${key}" data-price="${amount}" data-unit="${session ? 'session' : 'person'}" data-title="${title}">${title} · +${price(amount)} per ${session ? 'session' : 'person'}</option>`;
}).join('\n');
const fourDay = rate('/tours/4-days-varanasi-tour/');
const builder = readFileSync('scripts/partials/tour-planner.inc', 'utf8').trim()
  .replace('{{PDF_FIELDS}}', pdfRequestFields('bp', '/tours/'))
  .replace('{{CHOICES}}', choices).replace('{{EXTRAS}}', extras).replace('{{FOUR_DAY}}', price(fourDay));
function update(file, pattern, replacement) {
  const html = readFileSync(file, 'utf8');
  assert.ok(pattern.test(html), 'Missing tour planner insertion point in ' + file);
  writeFileSync(file, html.replace(pattern, replacement));
}
const page = 'tours/index.html';
update(page, /<section (?:class="days"|id="build-your-tour")[^>]*>[\s\S]*?<\/section>/, () => builder);
const assets = `<!-- TV_BUILDER_ASSETS -->
<link rel="stylesheet" href="/assets/css/tour-planner.css">
<script defer src="/assets/js/personal-itinerary.js"></script>
<script defer src="/assets/js/tour-planner.js"></script>
<!-- TV_BUILDER_ASSETS_END -->`;
update(page, /(?:<!-- TV_BUILDER_ASSETS -->[\s\S]*?<!-- TV_BUILDER_ASSETS_END -->\s*)?<\/head>/, assets + '\n</head>');

// Visitors coming from a particular tour should see that duration selected.
function shortcut(file, pattern, text, days) {
  const to = '/tours/' + (days ? '?days=' + days : '') + '#build-your-tour';
  const link = `<a data-tour-builder href="${to}" style="display:inline-block;margin-top:9px;font-weight:600;color:#124e4d;text-decoration:underline;text-underline-offset:4px">${text} →</a>`;
  const previous = /<a data-tour-builder [^>]*>[^<]*<\/a>/;
  if (previous.test(readFileSync(file, 'utf8'))) update(file, previous, link);
  else update(file, pattern, match => match + link);
}
shortcut('index.html', /<h2 id="varanasi-tours-title">[^<]*<\/h2><p>[^<]*<\/p>/, 'Build your own Varanasi tour');
for (const [i, [duration]] of lengths.entries()) {
  shortcut('tours/varanasi-tour-in-' + duration + '/index.html', /<p class="tv-pdf-price">[^<]*<\/p>/,
    'Personalise this trip and estimate your total', i + 1);
}
for (const slug of ['how-many-days-in-varanasi', 'varanasi-tour-cost-2026', 'varanasi-experience-prices',
  'varanasi-in-december', 'varanasi-in-january', 'sarnath-from-varanasi', 'varanasi-trip-womens-group',
  'private-boat-varanasi-group', 'varanasi-with-children', 'where-to-stay-in-varanasi']) {
  shortcut('blogs/post/' + slug + '/index.html', /<div class="tv-planning-head">[\s\S]*?<\/p>/,
    'Compare 1, 2 and 3 days in Varanasi with prices');
}
update('plan-my-journey/index.html', /<div class="pmj-hero-actions">(?:\s*<a data-tour-builder [^>]*>[^<]*<\/a>)?/,
  '<div class="pmj-hero-actions">\n<a data-tour-builder class="btn" href="/tours/#build-your-tour">Build a Varanasi tour</a>');

// Record the revision only for pages with substantial new planning content.
// Preserve newer revisions on subsequent builds.
const revised = new Set(['/tours/', '/blogs/post/sarnath-from-varanasi/', '/blogs/post/varanasi-in-december/', '/blogs/post/varanasi-in-january/']);
const sitemap = readFileSync('sitemap.xml', 'utf8').replace(/<url><loc>https:\/\/www\.tourvaranasi\.com(\/[^<]*)<\/loc>(?:<lastmod>([^<]*)<\/lastmod>)?<\/url>/g,
  (entry, route, date) => {
    if (!revised.delete(route) || date >= '2026-12-17') return entry;
    return entry.replace(/(?:<lastmod>[^<]*<\/lastmod>)?<\/url>/, '<lastmod>2026-12-17</lastmod></url>');
  });
assert.equal(revised.size, 0, 'Missing updated planning page in sitemap');
writeFileSync('sitemap.xml', sitemap);
console.log('Tour builder, comparison and personalised PDF links added.');
