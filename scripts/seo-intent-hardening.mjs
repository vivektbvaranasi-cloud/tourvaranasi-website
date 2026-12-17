import { guideSuggestions } from './varanasi-guides-dec-2026.mjs';
import { readFile, writeFile } from 'node:fs/promises';

const pages = [
  {
    path: 'tours/index.html',
    oldNames: ['Varanasi, at your own pace.', 'Private Varanasi Tours & Sacred Journeys'],
    title: 'Private Varanasi Tours | Local Guides & Custom Itineraries',
    name: 'Private Varanasi Tours',
    description: 'Private Varanasi tours with local guides, sunrise Ganges boat rides, Kashi Vishwanath, Ganga Aarti, Sarnath and thoughtfully paced custom itineraries.',
    relatedHeading: 'Start with the right private Varanasi itinerary.',
    relatedIntro: 'Choose the stay length first, then add the river, old-city, temple and Sarnath experiences that matter most to you.',
    relatedItems: [
      ['/tours/varanasi-tour-in-two-days/', '2 Days Varanasi Tour', 'A practical first visit with Ganga Aarti, sunrise on the Ganges, Kashi Vishwanath and Sarnath.'],
      ['/tours/varanasi-tour-in-three-days/', '3 Days Varanasi Tour', 'A more relaxed private itinerary with extra time for food, craft and neighbourhood experiences.'],
      ['/blogs/post/how-many-days-in-varanasi/', 'How Many Days in Varanasi?', 'Compare one, two, three and longer stays before deciding your pace.']
    ]
  },
  {
    path: 'tours/varanasi-tour-in-one-day/index.html',
    oldNames: ['1 Day Varanasi Tour'],
    title: 'Varanasi One Day Tour | Private Full-Day Itinerary',
    name: 'Varanasi One Day Tour',
    description: 'A private one-day Varanasi tour covering the sunrise Ganges boat ride, old city and Kashi Vishwanath area, Sarnath and evening Ganga Aarti in one practical full-day plan.',
    relatedHeading: 'Compare Varanasi tours: 1, 2 or 3 days',
    relatedIntro: 'You are viewing the one-day tour: a full day covering the essentials. Choose two days for more breathing space, or three for extra cultural experiences.',
    relatedItems: [
      ['/blogs/post/how-many-days-in-varanasi/', 'How Many Days in Varanasi?', 'Compare one, two and three-day stays before choosing the right pace.'],
      ['/tours/varanasi-tour-in-two-days/', '2 Days Varanasi Tour', 'Choose the two-day plan when you want the same essentials with more breathing space.'],
      ['/tours/varanasi-tour-in-three-days/', '3 Days Varanasi Tour', 'Allow more time for the ghats, craft, food and cultural experiences.']
    ]
  },
  {
    path: 'tours/varanasi-tour-in-two-days/index.html',
    oldNames: ['2 Day Varanasi Itinerary', '2 Days Varanasi Tour', '2 Days Varanasi Tour | Practical Private Itinerary | Tour Varanasi', '2 Days Varanasi Tour | Practical Private Itinerary'],
    title: '2 Days Varanasi Tour | Private Varanasi Itinerary',
    name: '2 Days Varanasi Tour',
    description: 'A private 2 days Varanasi tour with Ganga Aarti, sunrise boat ride, Kashi Vishwanath, old-city walk and Sarnath, planned at a comfortable pace.',
    relatedHeading: 'Compare Varanasi tours: 1, 2 or 3 days',
    relatedIntro: 'You are viewing the two-day tour: our practical first-visit itinerary. Compare the compact one-day option or allow a third day for culture and a slower pace.',
    relatedItems: [
      ['/blogs/post/how-many-days-in-varanasi/', 'How Many Days in Varanasi?', 'Compare the trade-offs between one, two, three and longer stays.'],
      ['/tours/varanasi-tour-in-three-days/', '3 Days Varanasi Tour', 'Add a third day when you want a slower pace and more cultural depth.'],
      ['/tours/varanasi-tour-in-one-day/', 'Varanasi One Day Tour', 'Fit the main sights into one full day when your time in Varanasi is limited.']
    ]
  },
  {
    path: 'tours/varanasi-tour-in-three-days/index.html',
    oldNames: ['3 Day Varanasi Itinerary', '3 Days Varanasi Tour', '3 Days Varanasi Tour | Private Practical Itinerary | Tour Varanasi'],
    title: '3 Days Varanasi Tour | Private Varanasi Itinerary',
    name: '3 Days Varanasi Tour',
    description: 'A relaxed 3 days Varanasi tour with the Ganges, Kashi Vishwanath, Sarnath, old-city walks, food, craft and cultural experiences.',
    relatedHeading: 'Compare Varanasi tours: 1, 2 or 3 days',
    relatedIntro: 'You are viewing the three-day tour, with extra time for culture, craft and neighbourhood experiences. Compare the shorter options if your stay is limited.',
    relatedItems: [
      ['/blogs/post/how-many-days-in-varanasi/', 'How Many Days in Varanasi?', 'Compare stay lengths and decide how much time suits your travel style.'],
      ['/tours/varanasi-tour-in-one-day/', 'Varanasi One Day Tour', 'A compact full day covering the river, old city, Sarnath and evening Aarti.'],
      ['/tours/varanasi-tour-in-two-days/', '2 Days Varanasi Tour', 'Cover the main sights over two days, with time to rest between outings.']
    ]
  },
  {
    path: 'tours/varanasi-boat-ride/index.html',
    oldNames: ['Sunrise Boat Ride in Varanasi'],
    title: 'Sunrise Boat Ride Varanasi | Private Ganges Boat Tour',
    name: 'Sunrise Boat Ride in Varanasi',
    description: 'Private sunrise boat ride in Varanasi on the Ganges, with practical timing, ghat route, river-condition guidance and optional old-city walk.',
    relatedHeading: 'Build the sunrise boat into a practical Varanasi morning.',
    relatedIntro: 'The river is best treated as the beginning of the morning, then connected naturally with the ghats, old city and temple area.',
    relatedItems: [
      ['/blogs/post/sunrise-boat-ride-varanasi-guide/', 'Sunrise Boat Ride Guide', 'Read practical advice on timing, route, river conditions and what to expect.'],
      ['/tours/varanasi-tour-in-two-days/', '2 Days Varanasi Tour', 'Combine the sunrise boat with the old city, Kashi Vishwanath, Ganga Aarti and Sarnath.'],
      ['/tours/varanasi-walking-tour/', 'Old City Walking Tour', 'Continue from the ghats into Varanasi’s lanes, bazaars and sacred geography.']
    ]
  },
  {
    path: 'tours/evening-prayer-ceremony/index.html',
    oldNames: ['Evening Ganga Aarti in Varanasi', 'Ganga Aarti in Varanasi'],
    title: 'Ganga Aarti Varanasi | Reserved Ghat Chairs & Private Guide',
    name: 'Ganga Aarti in Varanasi',
    description: 'Watch Ganga Aarti from reserved ghat chairs with a local guide in Varanasi. Ask for a separate quote for a balcony or Sankalp participation if available.',
    relatedHeading: 'Choose the right way to experience Ganga Aarti.',
    relatedIntro: 'See what the reserved chair includes, how the optional balcony and Sankalp arrangements work and which river permissions need checking for your date.',
    relatedItems: [
      ['/blogs/post/ganga-aarti-varanasi-guide/', 'Ganga Aarti Guide', 'Compare the main viewing options and understand what each experience actually feels like.'],
      ['/tours/varanasi-tour-in-two-days/', '2 Days Varanasi Tour', 'Place the evening Aarti inside a practical first-time Varanasi itinerary.'],
      ['/tours/varanasi-boat-ride/', 'Sunrise Boat Ride Varanasi', 'Pair the evening ceremony with a private sunrise experience on the Ganges.']
    ]
  },
  {
    path: 'tours/varanasi-sarnath-tour/index.html',
    oldNames: ['Private Sarnath Tour from Varanasi'],
    title: 'Sarnath Tour from Varanasi | Private Half-Day Tour',
    name: 'Private Sarnath Tour from Varanasi',
    description: 'Private Sarnath tour from Varanasi with Dhamek Stupa, Buddhist ruins, Mulagandha Kuti Vihara and museum planning, with an expert local guide.',
    relatedHeading: 'Give Sarnath enough time to make sense.',
    relatedIntro: 'A private half day allows the archaeological landscape and Buddhist meaning to be understood together rather than treated as a quick photo stop.',
    relatedItems: [
      ['/blogs/post/sarnath-from-varanasi/', 'Sarnath from Varanasi Guide', 'Plan realistic timing, monument order and the Friday museum closure.'],
      ['/tours/varanasi-tour-in-two-days/', '2 Days Varanasi Tour', 'Combine Sarnath with the Ganges, old city, Kashi Vishwanath and Ganga Aarti.'],
      ['/blogs/post/buddhist-circuit-from-varanasi/', 'Buddhist Circuit from Varanasi', 'Continue from Sarnath to Bodh Gaya, Rajgir, Nalanda and the wider Buddhist circuit.']
    ]
  }
];

// These pages share the existing related-card layout. Select their links from
// the actual destination, independently of place names in navigation and footers.
const cityGuides = [
  {
    city: 'ayodhya',
    heading: 'Plan your visit to Ayodhya',
    intro: 'Choose your temple morning, riverside evening and the private tour that fits your arrival.',
    tour: ['/tours/ayodhya-tour-in-two-days/', 'Private two-day Ayodhya tour', 'See the temple visits, local transport and services included in a one-night stay.'],
    itinerary: ['/blogs/post/ayodhya-itinerary-two-days/', 'How to spend two days in Ayodhya', 'Fit Ram Mandir and the Saryu around your arrival and departure times.'],
    activity: ['/blogs/post/saryu-aarti-ayodhya-ram-ki-paidi/', 'Saryu Aarti at Ram ki Paidi', 'Plan your arrival at the ghat, choose a viewing spot and ask about Deep Daan.'],
    prices: ['/blogs/post/ayodhya-private-tour-cost/', 'Ayodhya tour prices and inclusions', 'Compare what is included in one-, two- and three-day private visits.'],
    otherGuides: ['/travel-guide/ayodhya-ram-mandir-wheelchair-assistance/']
  },
  {
    city: 'lucknow',
    heading: 'Plan your visit to Lucknow',
    intro: 'Choose your heritage visits, a walk through Chowk and the private tour that fits your stay.',
    tour: ['/tours/lucknow-tour-in-two-days/', 'Private two-day Lucknow tour', 'See the heritage itinerary, car, guide and monument visits.'],
    itinerary: ['/blogs/post/lucknow-itinerary-2-days/', 'How to spend two days in Lucknow', 'Plan a morning at the Imambaras, an evening in Chowk and time for the Residency.'],
    activity: ['/blogs/post/lucknow-chowk-food-chikankari-walk/', 'Chowk food and chikankari walk', 'Choose tasting stops and embroidery shops for a guided walk through the old city.'],
    prices: ['/blogs/post/lucknow-private-tour-cost/', 'Lucknow tour prices and inclusions', 'Compare sightseeing packages and see which food and craft visits are optional.'],
    otherGuides: []
  }
];

const planningPages = cityGuides.flatMap(({city, heading, intro, tour, itinerary, activity, prices, otherGuides}) => {
  const routes = [
    `/destinations/${city}/`, `/tours/${city}-tour-in-one-day/`, tour[0], `/tours/${city}-tour-in-three-days/`,
    itinerary[0], activity[0], prices[0], ...otherGuides
  ];
  return routes.map(route => ({
    path: route.slice(1) + 'index.html',
    relatedHeading: heading,
    relatedIntro: intro,
    relatedItems: [tour, itinerary, activity, prices].filter(([href]) => href !== route).slice(0, 3)
  }));
});

for (const month of ['december', 'january']) {
  planningPages.push({
    path: `blogs/post/varanasi-in-${month}/index.html`,
    relatedHeading: 'Private tours for a winter stay in Varanasi',
    relatedIntro: 'Compare a two-day visit with a slower three-day itinerary, or book a local guide if you already have transport.',
    relatedItems: [
      ['/tours/varanasi-tour-in-two-days/', 'Private two-day Varanasi tour', 'Plan the old city, evening Aarti and Sarnath across two days.'],
      ['/tours/varanasi-tour-in-three-days/', 'Private three-day Varanasi tour', 'Leave time for a later river outing when morning fog delays boats.'],
      ['/travel-guide/private-tour-guide-varanasi/', 'Book a private Varanasi guide', 'Compare guide-only arrangements with a tour including transport.']
    ]
  });
}

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
}

function setTitle(html, title) {
  return html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`);
}

function setMeta(html, attr, key, value) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`<meta\\b[^>]*\\b${attr}=["']${escapedKey}["'][^>]*>`, 'i');
  const tag = `<meta ${attr}="${key}" content="${escapeHtml(value)}"/>`;
  return re.test(html) ? html.replace(re, tag) : html.replace(/<\/head>/i, `${tag}\n</head>`);
}

function setH1(html, value) {
  return html.replace(/<h1>[^<]*<\/h1>/i, `<h1>${value}</h1>`);
}

function replaceExactNames(html, names, replacement) {
  for (const name of names) html = html.replaceAll(name, replacement);
  return html;
}

function relatedItemLabel(href) {
  if (href.startsWith('/tours/')) return 'Private itinerary';
  if (href.startsWith('/experiences/')) return 'Local experience';
  if (href.startsWith('/blogs/') || href.startsWith('/travel-guide/')) return 'Planning guide';
  return 'Continue planning';
}

function relatedBlock(config) {
  const cards = config.relatedItems.map(([href, title, text]) =>
    `<a class="tv-planning-card" href="${href}"><span class="tv-planning-meta">${relatedItemLabel(href)}</span><h3>${title}</h3><p>${text}</p><span class="tv-planning-link">Explore <span aria-hidden="true">→</span></span></a>`
  ).join('');
  return `<!-- TV_INTERNAL_LINKS_START -->\n<section class="tv-planning" aria-labelledby="continue-planning"><div class="tv-planning-shell"><div class="tv-planning-head"><div class="tv-planning-kicker">Continue planning</div><h2 id="continue-planning">${config.relatedHeading}</h2><p>${config.relatedIntro}</p></div><div class="tv-planning-grid">${cards}</div></div></section>\n<!-- TV_INTERNAL_LINKS_END -->`;
}

function ensurePlanningStylesheet(html) {
  const href = '/assets/css/continue-planning.css';
  if (html.includes(href)) return html;
  return html.replace('</head>', `<link rel="stylesheet" href="${href}"/>\n</head>`);
}

function ensureToursPlanningStyles(html, config) {
  if (config.path !== 'tours/index.html' || html.includes('/* TV_TOURS_PLANNING */')) return html;
  const css = `
<style>
/* TV_TOURS_PLANNING */
.tours-planning{background:#f3eee6;padding:84px 0 90px;border-top:1px solid rgba(221,216,207,.8)}
.tours-planning-head{max-width:780px;margin:0 auto 42px;text-align:center}
.tours-planning-head .kicker{margin-bottom:12px;font-size:14px;line-height:1.25;font-weight:700;letter-spacing:.11em}
.tours-planning-head h2{font-family:var(--heading);font-size:40px;line-height:1.12;font-weight:500;letter-spacing:-.02em;color:var(--ink);margin:0 0 14px}
.tours-planning-head p{max-width:690px;margin:0 auto;font-size:15px;line-height:1.7;color:var(--muted)}
.tours-planning-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.tours-planning-card{display:flex;flex-direction:column;min-height:255px;background:#fffdf9;border:1px solid var(--line);padding:28px 28px 26px;transition:transform .2s ease,box-shadow .2s ease,border-color .2s ease}
.tours-planning-card:hover{transform:translateY(-4px);box-shadow:0 14px 32px rgba(54,49,43,.08);border-color:#cfc6bb}
.tours-planning-meta{font-size:9px;line-height:1.2;letter-spacing:.14em;text-transform:uppercase;color:var(--terracotta-dark);font-weight:600;margin-bottom:24px}
.tours-planning-card h3{font-family:var(--heading);font-size:27px;line-height:1.16;font-weight:600;color:var(--ink);margin:0 0 12px}
.tours-planning-card p{font-size:13px;line-height:1.7;color:var(--muted);margin:0 0 24px}
.tours-planning-link{display:inline-flex;align-items:center;gap:8px;margin-top:auto;font-size:12px;font-weight:600;color:var(--river)}
.tours-planning-link span{transition:transform .2s ease}
.tours-planning-card:hover .tours-planning-link span{transform:translateX(4px)}
@media(max-width:820px){
  .tours-planning{padding:66px 0 72px}
  .tours-planning-head{margin-bottom:30px;text-align:left}
  .tours-planning-head h2{font-size:33px}
  .tours-planning-head p{margin-left:0}
  .tours-planning-grid{grid-template-columns:1fr;gap:14px}
  .tours-planning-card{min-height:0;padding:24px 22px}
  .tours-planning-meta{margin-bottom:14px}
  .tours-planning-card h3{font-size:24px}
}
</style>`;
  return html.replace('</head>', css + '\n</head>');
}

let changed = 0;
for (const config of [...pages, ...planningPages, ...guideSuggestions]) {
  const before = await readFile(config.path, 'utf8');
  let html = before;
  if (config.title) {
    html = replaceExactNames(html, config.oldNames, config.name);
    html = setTitle(html, config.title);
    html = setMeta(html, 'name', 'description', config.description);
    html = setMeta(html, 'property', 'og:title', config.title);
    html = setMeta(html, 'property', 'og:description', config.description);
    html = setMeta(html, 'name', 'twitter:title', config.title);
    html = setMeta(html, 'name', 'twitter:description', config.description);
    html = setH1(html, config.name);
  }
  html = html.replace(/<!-- TV_INTERNAL_LINKS_START -->[\s\S]*?<!-- TV_INTERNAL_LINKS_END -->/i, relatedBlock(config));
  html = ensurePlanningStylesheet(html);
  if (html !== before) {
    await writeFile(config.path, html);
    changed++;
  }
}

console.log(`SEO intent hardening applied to ${changed} pages.`);
