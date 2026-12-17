// Assign photos after all editorial, guest and itinerary sections exist.
// Each route lists its opening picture first, then the images in reading order.
// A null entry deliberately lets a short section stand on its own.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { layout } from './story-photo-layout.mjs';

const manifest = JSON.parse(readFileSync(new URL('./story-photos.json', import.meta.url)));
const escape = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const set = (tag, attr, value) => {
  const attribute = ' ' + attr + '="' + escape(String(value)) + '"';
  const pattern = new RegExp(' ' + attr + '="[^"]*"');
  return pattern.test(tag) ? tag.replace(pattern, () => attribute) : tag.replace(/\/?>(?=$)/, end => attribute + end);
};
const images = new Map();
const copyOnRight = new Set(['varanasi-tour-in-two-days', 'solo-tour-for-women-1',
  'subah-e-banaras-yoga-breakfast', 'varanasi-tour-in-one-day']);

function reserve(route, src) {
  const previous = images.get(src);
  if (previous) throw new Error('Reused photo ' + src + ' on ' + previous + ' and ' + route);
  if (!existsSync('.' + src)) throw new Error('Missing photo ' + src);
  images.set(src, route);
}

const cdn = src => '/.netlify/images?url=' + encodeURIComponent(src) + '&w=1920&fm=webp&q=78';

function metadata(html, opening, background) {
  const url = 'https://www.tourvaranasi.com' + opening.src;
  return html.replace(/<link\b[^>]*>/g, tag => {
    if (!tag.includes('rel="preload"') || !tag.includes('as="image"')) return tag;
    return set(tag, 'href', background ? cdn(opening.src) : opening.src);
  }).replace(/<meta\b[^>]*>/g, tag => {
    if (/"(?:og|twitter):image"/.test(tag)) return set(tag, 'content', url);
    if (/"(?:og|twitter):image:alt"/.test(tag)) return set(tag, 'content', opening.alt);
    return tag;
  }).replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g, (all, before, data, after) => {
    let changed = false;
    const graph = JSON.parse(data, (key, node) => {
      if (!node || typeof node !== 'object') return node;
      if (['BlogPosting','Service','TouristTrip','WebPage'].includes(node['@type'])) {
        if (typeof node.image === 'string') { node.image = url; changed = true; }
        if (node.primaryImageOfPage?.url) { node.primaryImageOfPage.url = url; changed = true; }
      }
      return node;
    });
    return changed ? before + JSON.stringify(graph).replaceAll('<', '\\u003c') + after : all;
  });
}

function img(tag, photo, first) {
  let result = tag.replace(/ (?:data-fallback-src|srcset|sizes|style|onerror|loading|fetchpriority)="[^"]*"/g, '');
  for (const attr of ['src','alt','width','height']) result = set(result, attr, photo[attr]);
  result = set(result, 'decoding', 'async');
  result = first ? set(result,'fetchpriority','high') : set(result,'loading','lazy');
  if (photo.focus) result = set(result,'style','object-position:50% ' + photo.focus + '%');
  return result;
}

// Preserve useful planning advice where the accompanying scene still matches.
const keepCaption = new Set([
  'agra-one-day','ayodhya-itinerary-two-days','baidyanath-dham-darshan-puja-guide',
  'best-time-to-visit-varanasi','brijrama-palace-varanasi','buddhist-circuit-from-varanasi',
  'classical-music-in-varanasi','delhi-gateway-sacred-north-india','deoghar-senior-citizens-family-travel-guide',
  'deoghar-varanasi-vande-bharat-guide','dev-diwali-in-varanasi','how-many-days-in-varanasi',
  'kashi-vishwanath-temple-darshan-guide','kashi-vishwanath-vs-bhu-temple','kushinagar-lumbini-guide',
  'prayag-ghat-varanasi-walk','prayagraj-one-day-guide','rajgir-nalanda-guide','sarnath-from-varanasi',
  'subah-e-banaras-assi-ghat','sunrise-boat-ride-varanasi-guide','tilak-prasad-aarti-varanasi',
  'varanasi-airport-to-ghats-hotels-guide','varanasi-photography-etiquette','varanasi-trip-womens-group',
  'varanasi-with-children','what-to-wear-in-varanasi','where-to-stay-in-varanasi','first-time-in-varanasi'
]);

const blocks = /<figure\b[^>]*>[\s\S]*?<\/figure>|<(?:div|section)\b(?=[^>]*class="(?:tour-detail-hero|frame)")(?=[^>]*background-image:)[^>]*>|<img\b[^>]*>/g;
function render(route, original, list) {
  const opening = list[0];
  const slug = route.split('/').at(-1);
  let current = 0;
  let background = false;
  let html = original.replace(blocks, tag => {
    const figure = tag.startsWith('<figure');
    const picture = figure ? tag.match(/<img\b[^>]*>/)?.[0] : tag;
    if (!picture || /src="[^"]*(?:logo|simpleicons\.org)|class="tv-pdf-cover"/.test(picture)) return tag;
    const photo = list[current++];
    if (photo === undefined) throw new Error('Unexpected photo in ' + route);
    if (!photo) {
      if (figure) return '';
      if (tag.includes('class="itinerary-image"')) return '<!--no-day-photo-->';
      throw new Error('Unrecognised optional photo in ' + route);
    }
    if (figure) {
      const result = tag.replace(picture, () => img(picture, photo, false));
      if (keepCaption.has(slug)) return result;
      return result.replace(/<figcaption\b[^>]*>[\s\S]*?<\/figcaption>/,
        () => '<figcaption>' + escape(photo.caption || photo.alt + '.') + '</figcaption>');
    }
    if (tag.startsWith('<img')) return img(tag, photo, current === 1);
    if (current !== 1) throw new Error('Unexpected background in ' + route);
    background = true;
    const position = photo.focus ? ';background-position:50% ' + photo.focus + '%' : '';
    const style = "background-image:url('" + cdn(photo.src) + "')" + position;
    // A role of img on the whole header hides the title and links in some screen readers.
    const side = copyOnRight.has(slug) ? 'right' : 'left';
    const parent = tag.replace(/ (?:role|aria-label|style)="[^"]*"/g, '').replace(/>$/, ' data-story-cover="' + side + '">');
    return parent + '<div class="story-scene" role="img" aria-label="' + escape(photo.alt) +
      '" style="' + escape(style) + '"></div>';
  });
  if (current !== list.length) throw new Error(route + ' expected ' + list.length + ' photos, found ' + current);
  html = metadata(html, opening, background)
    .replace('aria-label="Ayodhya temple and river photographs"', 'aria-label="Street scenes in Ayodhya"')
    .replace('aria-label="Lucknow heritage and culinary photographs"', 'aria-label="Historic Lucknow"')
    .replace('aria-label="Optional hosted meal photographs"', 'aria-label="Chowk and Gomti Nagar"');
  if (route.startsWith('tours/lucknow-') && !html.includes('/assets/images/featured/lucknow-')) {
    // These captions credit the three retired images only.
    html = html.replace(/<p[^>]*>(?:Rumi Darwaza photo|Photo): <a href="https:\/\/commons\.wikimedia\.org\/wiki\/File:[^<]*<\/a>, <a href="https:\/\/creativecommons\.org\/licenses\/by-sa\/[34]\.0\/">CC BY-SA [34]\.0<\/a>[^<]*<\/p>/g, '');
  }
  if (background) html = html.replace('</head>', '<link rel="stylesheet" href="/assets/css/story-photos.css">\n</head>');
  return layout(html);
}

for (const [route, photos] of Object.entries(manifest)) {
  const file = route + '/index.html';
  if (!photos[0]) throw new Error('Missing opening photo for ' + route);
  for (const {src,alt} of photos.filter(Boolean)) {
    if (!alt) throw new Error('Missing photo description for ' + src);
    reserve(route, src);
  }
  const before = readFileSync(file, 'utf8');
  if (before.includes('<!--TV_STORY_PHOTOS-->') && photos.every(p => !p || before.includes(p.src))) continue;
  const after = render(route, before, photos).replace('</head>', '<!--TV_STORY_PHOTOS--></head>');
  writeFileSync(file, after);
}
// Directory hero images are preloaded backgrounds. The homepage hero is an img.
for (const route of ['index.html','blogs/index.html','tours/index.html','experiences/index.html']) {
  const html = readFileSync(route, 'utf8');
  const photos = [...html.matchAll(/<img\b[^>]*? src="(\/assets\/images\/[^"]+)"/g)].map(m => m[1]);
  if (route !== 'index.html') {
    const preload = html.match(/<link\b(?=[^>]*as="image")(?=[^>]*rel="preload")[^>]*? href="([^"]+)"/)?.[1];
    if (!preload) throw new Error('Missing directory cover on ' + route);
    const link = new URL(preload.replaceAll('&amp;', '&'), 'https://www.tourvaranasi.com');
    photos.push(link.searchParams.get('url') || link.pathname);
  }
  for (const photo of photos) reserve(route, photo);
}
console.log('Verified ' + images.size + ' different photos on the homepage, directories and ' +
  Object.keys(manifest).length + ' articles and itineraries.');
