// Run after the hub markup, prices and planner are generated. Keep every card
// and its links in the original order. Identify features by URL, never by rank.
import fs from 'node:fs';

const image = file => {
  const src = '/assets/images/' + file;
  if (!fs.existsSync('.' + src)) throw new Error('Missing directory image ' + src);
  return src;
};
const guides = new Map([
  ['/blogs/post/triveni-sangam-boat-ride-prayagraj/', ["journeys/prayagraj-kumbh.webp", "Boats gather on the Ganges against a hazy Prayagraj skyline", 1120, 843]],
  ['/blogs/post/lucknow-itinerary-2-days/', ["journeys/lucknow-minarets.webp", "A slender minaret rises above the domes of a Lucknow mosque", 1120, 912]],
  ['/blogs/post/varanasi-ayodhya-prayagraj-tour-cost/', ["journeys/prayagraj-khusro-bagh-mausoleum.webp", "Arched sandstone facade of a tomb at Khusro Bagh in Prayagraj", 1120, 840]],
  ['/blogs/post/deoghar-senior-citizens-family-travel-guide/', ["journeys/deoghar-punasi.webp", "Low sunlight forms a golden path across the water at Punasi Dam near Deoghar", 1120, 654]],
  ['/blogs/post/dev-diwali-in-varanasi/', ["journeys/varanasi-festival-night.webp", "Strings of flowers hang from a glowing canopy at night in Varanasi", 747, 1120]],
  ['/blogs/post/luxury-varanasi-tour/', ["journeys/varanasi-chet-singh.webp", "A narrow boat passes the stone towers of Chet Singh Ghat", 1120, 747]],
  ['/blogs/post/where-to-stay-in-varanasi/', ["journeys/varanasi-evening-river.webp", "Evening view of the Ganga through overhanging branches in Varanasi", 1600, 900]],
  ['/blogs/post/sarnath-from-varanasi/', ["journeys/sarnath-monks-stupa.webp", "Monks in red robes sit facing Dhamek Stupa in Sarnath", 1120, 747]],
  ['/blogs/post/buddhist-circuit-from-varanasi/', ["journeys/patna-riverfront.webp", "Evening lights along the riverfront beneath a cloudy sky in Patna", 1120, 841]],
  ['/blogs/post/varanasi-airport-to-ghats-hotels-guide/', ["journeys/varanasi-airport.webp", "Indian flag outside Lal Bahadur Shastri International Airport in Varanasi", 630, 1120]],
  ['/blogs/post/subah-e-banaras-assi-ghat/', ['user/privacy-varanasi-dawn.jpg', 'Boats in the morning mist on the Ganges at Varanasi', 1600, 900]],
  ['/blogs/post/private-boat-varanasi-group/', ['blog-oct-2026/f27e31ee5bdb.jpg', 'Passengers in life jackets on a river boat in Varanasi', 1200, 1600]],
  ['/blogs/post/tilak-prasad-aarti-varanasi/', ['pmj-temple-blessing.webp', 'A tilak being applied to a visitor’s forehead', 1448, 1086]],
  ['/travel-guide/varanasi-tour-for-senior-citizens/', ['guest_namo_ghat_audience.webp', 'Rows of seats for an audience at Namo Ghat', 687, 516]],
  ['/blogs/post/mathura-vrindavan-two-days/', ['destinations/mathura-janmabhoomi.jpg', 'Entrance to the Krishna Janmabhoomi complex in Mathura', 800, 442]]
]);
const experiences = new Map([
  ['/experiences/southern-kashi-walk/', ["journeys/varanasi-ghat-scene.webp", "Colourful flags rise above a busy landing at the Varanasi ghats", 1120, 747]],
  ['/tours/varanasi-boat-ride/', ['pmj-hero-boat-guide.webp', 'A guide pointing out the Varanasi riverfront from a boat', 1448, 1086]],
  ['/experiences/varanasi-food-walk/', ['pmj-street-food-guide.webp', 'Sampling food at a street stall in Varanasi', 1448, 1086]],
  ['/experiences/banaras-artisan-trail/', ['pmj-banarasi-weaving.webp', 'Examining the woven patterns on Banarasi textiles', 1448, 1086]],
  ['/experiences/private-kathak-experience/', ['guest_classical_performance.webp', 'A group of performers on stage in Varanasi', 687, 388]]
]);

function photo([file, alt, width, height]) {
  const focalPoint = file.endsWith('varanasi-airport.webp') ? ' style="object-position:50% 94%"' : '';
  return `<img src="${image(file)}" alt="${alt}" width="${width}" height="${height}"${focalPoint} loading="lazy" decoding="async"/>`;
}

function hero(html, oldFile, file, oldLabel, label) {
  const src = image(file);
  return html.replaceAll('/assets/images/' + oldFile, src)
    .replaceAll(encodeURIComponent('/assets/images/' + oldFile), encodeURIComponent(src))
    .replaceAll(`aria-label="${oldLabel}"`, `aria-label="${label}"`);
}

function blogs(html) {
  html = hero(html, 'user/sunrise-ganges.jpg', 'user/legal-varanasi-ghats-evening.jpg',
    'Boats on the misty River Ganges in early morning light in Varanasi', 'The stone steps of the Varanasi ghats in evening light');
  let number = 0;
  html = html.replace(/<article class="blog-hub-card"[^>]*>\s*<a class="blog-hub-image" href="([^"]+)"[^>]*>[\s\S]*?<\/a>([\s\S]*?)<h3(?: id="guide-title-\d+")?>/g,
    (_, href, meta) => {
      const featured = guides.get(href);
      const index = String(++number).padStart(2, '0');
      return `<article class="blog-hub-card"${featured ? ' data-feature' : ''}><a class="blog-hub-image" href="${href}" aria-labelledby="guide-title-${index}">${featured ? photo(featured) : ''}<span class="directory-number" aria-hidden="true">${index}</span></a>${meta}<h3 id="guide-title-${index}">`;
    });
  if (number !== (html.match(/class="blog-hub-card"/g) || []).length || !number) throw new Error('Unexpected guide markup');
  return html;
}

function activities(html) {
  html = hero(html, 'user/aarti-4.jpg', 'user/aarti-1.JPG',
    'Evening Ganga Aarti ceremony in Varanasi', 'Incense at the evening Ganga Aarti in Varanasi');
  let number = 0;
  html = html.replace(/(<a class="experience-card"[^>]*?)>\s*(?:<img [^>]*>)?(?:<span class="directory-number"[^>]*>\d+<\/span>)?\s*(?=<div class="experience-card-copy">)/g,
    (_, tag) => {
      const featured = experiences.get(tag.match(/href="([^"]+)"/)[1]);
      const index = String(++number).padStart(2, '0');
      return `${tag.replace(/ data-feature\b/, '')}${featured ? ' data-feature' : ''}>${featured ? photo(featured) : ''}<span class="directory-number" aria-hidden="true">${index}</span>`;
    });
  if (number !== (html.match(/class="experience-card"/g) || []).length || !number) throw new Error('Unexpected experience markup');
  return html;
}

const highlights = new Map([
  ['/tours/varanasi-tour-in-two-days/', ["journeys/varanasi-boat-at-dawn.webp", "Two gulls fly above a yellow boat on the Ganga at dawn", 1120, 840]],
  ['/tours/varanasi-tour-in-three-days/', ["journeys/varanasi-aarti-incense.webp", "Priests lift smoking incense burners above the steps during Ganga Aarti", 1120, 747]],
  ['/tours/4-days-varanasi-tour/', ["journeys/varanasi-ghat-steps.webp", "Golden light on broad riverside steps and wooden boats in Varanasi", 1120, 747]],
]);

function tours(html) {
  html = hero(html, 'guest_sunrise_diya_couple.webp', 'user/varanasi-sunrise-boat-homepage.jpg',
    'Guests on a private river experience in Varanasi', 'A boat near the ghats of Varanasi at sunrise');
  const planner = ['user/dawn-3.JPG', 'user/aarti-5.jpg', 'user/sarnath-1.jpg'];
  let count = 0;
  html = html.replace(/(<div class="bp-option">\s*<label>\s*<img [^>]*?src=")[^"]+"/g,
    (_, before) => before + image(planner[count++]) + '"');
  if (count !== planner.length) throw new Error('Unexpected planner options');
  return html
    .replace(/(<a class="card"[^>]*>)\s*<div class="card-image"><img [^>]*><\/div>(?=<div class="card-body">)/g,
      (original, tag) => {
        const shot = highlights.get(tag.match(/href="([^"]+)"/)[1]);
        return shot ? tag + '<div class="card-image">' + photo(shot) + '</div>' : original;
      })
    .replace(/(<div class="buddhist-image">)<img [^>]*>/, '$1' + photo(['user/sarnath-3.jpg', 'Buddhist temple in Sarnath', 600, 450]));
}

for (const [hub, transform] of Object.entries({ blogs, experiences: activities, tours })) {
  const file = hub + '/index.html';
  const html = fs.readFileSync(file, 'utf8')
    .replace(/<link rel="stylesheet" href="\/assets\/css\/photo-directories\.css[^"]*">\s*/g, '')
    .replace('</head>', '<link rel="stylesheet" href="/assets/css/photo-directories.css">\n</head>')
    .replace(/<body\b(?![^>]*data-directory=)/, `<body data-directory="${hub}"`);
  fs.writeFileSync(file, transform(html));
}
