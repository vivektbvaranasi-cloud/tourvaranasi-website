// Final homepage pass after pricing and structured data. Match each tour by URL
// so a change in the order of the cards cannot move a photo to the wrong city.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const opening = ['varanasi-guides/group-boat-diyas-ganga.webp', 1536, 1152, 50,
  'Travellers in life jackets holding flower lamps on a boat on the Ganga in Varanasi'];
const cards = {
  'varanasi-tour-in-one-day': ['varanasi-guides/tilak-on-ganga-boat.webp', 1536, 1152, 33,
    'A visitor receiving a tilak on a boat beside the Varanasi ghats'],
  'varanasi-tour-in-two-days': ['user/guest-w10.jpeg', 1599, 899, 47,
    'A crowd watching evening Ganga Aarti from the steps of the ghat'],
  'varanasi-tour-in-three-days': ['varanasi-guides/travellers-kashi-vishwanath-dham.webp', 1536, 1152, 50,
    'Visitors wearing prayer scarves in the courtyard of Kashi Vishwanath Dham'],
  'ayodhya-tour-in-one-day': ['user/ayodhya-temple-visit-guests.webp', 1600, 720, 50,
    'Two visitors standing beside painted temple columns in Ayodhya'],
  'ayodhya-tour-in-two-days': ['regional-luxury/ayodhya-saryu-river.webp', 1536, 1152, 78,
    'Travellers in saffron gathering beside the Saryu River in Ayodhya'],
  'ayodhya-tour-in-three-days': ['regional-luxury/ayodhya-temple-visit.webp', 1152, 1536, 62,
    'Visitors outside a brightly painted temple entrance in Ayodhya'],
  'lucknow-tour-in-one-day': ['regional-luxury/lucknow-rumi-darwaza.webp', 1152, 1536, 64,
    'Three visitors posing in front of an ornate arch in Lucknow'],
  'lucknow-tour-in-two-days': ['regional-luxury/lucknow-residency-guest.webp', 1536, 1022, 78,
    'A visitor posing in a commemorative photo frame at the Lucknow Residency'],
  'lucknow-tour-in-three-days': ['regional-luxury/lucknow-hosted-meal.webp', 1536, 1152, 47,
    'Guests sharing a meal with their hosts in Lucknow'],
  'varanasi-boat-ride': ['guest_sunrise_diya_couple.webp', 687, 857, 72,
    'Two travellers holding diyas on a sunrise boat ride in Varanasi'],
  'evening-prayer-ceremony': ['guest_aarti_participation.webp', 687, 916, 36,
    'Visitors holding a ceremonial lamp with a priest during Ganga Aarti'],
  'varanasi-walking-tour': ['varanasi-guides/prayag-ghat-varanasi-walk.webp', 1536, 1152, 50,
    'A group listening to a guide at Prayag Ghat in Varanasi'],
  'varanasi-sarnath-tour': ['blog-oct-2026/6f1ccd202471.jpg', 1200, 1600, 47,
    'Travellers together in the gardens in front of Dhamek Stupa at Sarnath']
};
const local = ['guest_market_blessing.webp', 1086, 1448, 16,
  'A visitor receiving a tilak from a priest beside a Varanasi market'];

function photo([file, width, height, position, alt], priority = false) {
  const src = '/assets/images/' + file;
  if (!existsSync('.' + src)) throw new Error('Missing homepage photograph ' + src);
  const loading = priority ? 'fetchpriority="high"' : 'loading="lazy"';
  // At the narrowest two-column widths the entire group must remain in view.
  const crop = priority ? 'object-position:32% 50%;height:auto;aspect-ratio:8/5' : 'object-position:50% ' + position + '%';
  return `<img src="${src}" alt="${alt}" width="${width}" height="${height}" ${loading} decoding="async" style="${crop}"/>`;
}

const homepage = 'index.html';
const original = readFileSync(homepage, 'utf8');
const heroPath = '/assets/images/' + opening[0];
// The generated image preload, OG, Twitter and JSON-LD use the same hero path.
let html = original.replaceAll('/assets/images/user/varanasi-sunrise-boat-homepage.jpg', heroPath)
  .replace(/(<figure class="home-river-photo">\s*)<img\b[^>]*>\s*<figcaption>[^<]*<\/figcaption>/,
    (_, prefix) => prefix + photo(opening, true) + '\n    <figcaption>Morning on the Ganga with diyas in hand</figcaption>')
  .replace(/(<div class="local-image">\s*)<img\b[^>]*>/,
    (_, prefix) => prefix + photo(local));

const remaining = new Set(Object.keys(cards));
html = html.replace(/(<a\b[^>]*class="(?:city-tour-card|experience-card)"[^>]*href="\/tours\/([^/"]+)\/"[^>]*>\s*<div class="(?:city-tour-photo|image-wrap)">\s*)<img\b[^>]*>/g,
  (originalTag, prefix, slug) => {
    if (!remaining.delete(slug)) return originalTag;
    return prefix + photo(cards[slug]);
  });
if (remaining.size || !html.includes(photo(opening, true)) || !html.includes(photo(local)))
  throw new Error('Homepage photograph slot missing. Check the opening, local section and cards ' + [...remaining].join(', '));

// Only remove credits for the three outgoing Wikimedia landmark images.
if (!html.includes('/assets/images/featured/lucknow-')) {
  html = html.replace(/<details class="city-photo-credits"><summary>Lucknow photo credits<\/summary><p>Landmark photography from Wikimedia Commons[\s\S]*?<\/details>/, '');
}
if (html !== original) writeFileSync(homepage, html);
console.log('Homepage checked 15 visitor photographs across Varanasi, Ayodhya, Lucknow and Sarnath.');
