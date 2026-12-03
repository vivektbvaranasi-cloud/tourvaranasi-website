/**
 * Focused SEO conversion/internal-link improvements — 17 October 2026.
 * Run AFTER all page builders and styling passes, BEFORE site audits.
 * Works on generated HTML; deterministic and safe to rerun.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { formatTourPrice } from './tour-rate.mjs';

const P = {
  wheelchair: 'travel-guide/ayodhya-ram-mandir-wheelchair-assistance/index.html',
  december: 'blogs/post/varanasi-in-december/index.html',
  sarnath: 'blogs/post/sarnath-from-varanasi/index.html',
  aarti: 'blogs/post/ganga-aarti-varanasi-guide/index.html',
  guide: 'travel-guide/private-tour-guide-varanasi/index.html',
  days: 'blogs/post/how-many-days-in-varanasi/index.html'
};

const STYLES = `<style id="tv-seo-oct26-style">
.tv-seo-oct26{box-sizing:border-box;max-width:980px;margin:24px auto;padding:21px 25px;background:#fcfbff;border:1px solid #e5dbf2;border-radius:14px;color:#302a38;font-size:15px;line-height:1.75}
.tv-seo-oct26 strong{color:#3e2d56}
.tv-seo-oct26 p{margin:0 0 7px}
.tv-seo-oct26 p:last-child{margin-bottom:0}
.tv-seo-oct26 a{color:#6a3a88;text-decoration:underline;text-underline-offset:3px;font-weight:650}
.tv-seo-oct26 a:focus-visible{outline:2px solid #6a3a88;outline-offset:3px}
@media(max-width:700px){.tv-seo-oct26{margin:20px 16px;padding:17px 18px;font-size:14px}}
</style>`;

const esc = s => s.replaceAll('&', '&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
function metadata(html, title, description) {
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`);
  for (const [attr, key, value] of [
    ['name','description',description],
    ['property','og:title',title],
    ['property','og:description',description],
    ['name','twitter:title',title],
    ['name','twitter:description',description]
  ]) {
    let replaced = false;
    html = html.replace(/<meta\b[^>]*>/gi, tag => {
      if (replaced || !new RegExp(`\\b${attr}=["']${key}["']`, 'i').test(tag)) return tag;
      replaced = true;
      return `<meta ${attr}="${key}" content="${esc(value)}"/>`;
    });
    if (!replaced) throw new Error(`Missing meta ${key} on priority page`);
  }
  return html;
}

function ensureStyle(html) {
  return html.includes('id="tv-seo-oct26-style"') ? html : html.replace('</head>', STYLES + '\n</head>');
}
function box(aria, body) {
  return `<aside class="tv-seo-oct26" aria-label="${esc(aria)}">${body}</aside>`;
}
function addNearArticleStart(html, slug, block, afterQuickAnswer) {
  const marker = `<!-- TV_SEO_OCT26_${slug}_START -->`;
  const end = `<!-- TV_SEO_OCT26_${slug}_END -->`;
  if (afterQuickAnswer) {
    // Replace older versions, including those below the lead photograph.
    html = html.replace(new RegExp(marker + '[\\s\\S]*?' + end + '\\s*', 'g'), '');
    const answer = /<div class="quick-answer">[\s\S]*?<\/div>/;
    if (!answer.test(html)) throw new Error(`Missing quick answer on ${slug}`);
    return html.replace(answer, match => `${match}${marker}\n${block}\n${end}\n`);
  }
  if (html.includes(marker)) return html;
  const section = html.indexOf('<section class="section narrow prose"');
  if (section < 0) throw new Error(`Missing prose section on ${slug}`);
  const h2 = html.indexOf('<h2', section);
  if (h2 < 0 || h2 > html.indexOf('</section>', section)) throw new Error(`Missing article H2 on ${slug}`);
  return html.slice(0,h2) + marker + '\n' + block + `\n${end}\n` + html.slice(h2);
}

const sarnathTour = '/tours/varanasi-sarnath-tour/';
const sarnathPickupMessage = 'Please check a private half-day Sarnath trip from my hotel. Hotel or area: __. Date: __. Guests: __. I need to be back by: __. Please confirm the pickup point, return time and price.';
const sarnathWhatsApp = 'https://wa.me/917457905011?text=' + encodeURIComponent(sarnathPickupMessage);
const aartiTour = '/tours/evening-prayer-ceremony/';
const durations = [
  ['One day', 'one-day', 'For a full day in the city, from sunrise to evening Aarti.'],
  ['Two days', 'two-days', 'For an arrival evening by the ghats and a second day for the river, temples and Sarnath.'],
  ['Three days', 'three-days', 'For two nights, with separate mornings for the old city and Sarnath.']
];
const brochureChoices = durations.map(([label, slug, summary]) => {
  const route = `/tours/varanasi-tour-in-${slug}/`;
  return `<li><strong>${label} · from ₹${formatTourPrice(route, 2)} for two.</strong> ${summary} <a href="${route}#itinerary-pdf">${label} in Varanasi: photo itinerary and quote (PDF)</a></li>`;
}).join('');

const priority = [
  {
    path:P.wheelchair, key:'WHEELCHAIR',
    title:'Ayodhya Ram Mandir Wheelchair Booking, Counter and Charges',
    description:'Request a wheelchair at the Ayodhya Ram Mandir counter. See which ID to carry, how attendant charges work and how to arrange assistance from your vehicle.',
    body:box('Plan wheelchair-friendly Ayodhya sightseeing',
      '<p><strong>Travelling with parents or a guest who has difficulty walking?</strong> Compare our <a href="/tours/ayodhya-tour-in-two-days/">private two-day Ayodhya itinerary</a> and <a href="/plan-my-journey/">ask for a mobility-aware plan</a>. Temple wheelchairs are allocated through the temple counter, subject to its assessment and arrangements; they cannot be guaranteed in advance.</p>')
  },
  {
    path:P.december,key:'DECEMBER',
    body:box('Choose your December Varanasi itinerary',
      '<p><strong>Planning a December visit?</strong> Compare our <a href="/tours/varanasi-tour-in-two-days/">two-day private Varanasi tour</a>, <a href="/tours/varanasi-tour-in-three-days/">three-day private tour</a> and <a href="/tours/4-days-varanasi-tour/">four-day itinerary</a> before fixing your dates.</p><p>We can arrange a private guide, car, suitable Ganga Aarti seating and Sarnath. Winter river outings depend on permission, visibility and local conditions. <a href="/plan-my-journey/">Request a tailored December itinerary</a>.</p>')
  },
  {
    path:P.sarnath,key:'SARNATH', afterQuickAnswer:true,
    body:box('Private Sarnath visit options',
      `<p><strong>Private half-day Sarnath tour from ₹${formatTourPrice(sarnathTour, 2)} for two.</strong> The starting price includes GST, a private sedan, a local guide and the listed entrance fees. Allow about 2½ hours at Sarnath plus the drive each way. <a href="#sarnath-pickup">Check the pickup and return times for your hotel area</a>.</p><p><a href="${sarnathWhatsApp}">Ask on WhatsApp about pickup from my hotel on my date</a> or <a href="${sarnathTour}">see the Sarnath itinerary and inclusions</a>.</p>`)
  },
  {
    path:P.aarti,key:'AARTI', afterQuickAnswer:true,
    body:box('Private Ganga Aarti arrangements',
      `<p><strong>Ganga Aarti with reserved chairs starts at ₹${formatTourPrice(aartiTour, 2)} for two, including GST.</strong> Meet in the old city for a local guide, cycle rickshaw and reserved seating. <a href="${aartiTour}">See the viewing options and inclusions</a> or <a href="${aartiTour}#plan">check seating for your date</a>.</p>`)
  },
  {
    path:P.guide,key:'PRIVATE_GUIDE',
    title:'Private Tour Guide in Varanasi | Fees & Guided Tours',
    description:'Book an English-speaking private tour guide in Varanasi. Compare guide-only visits, private car tours, Sarnath, Ganga Aarti and custom 2–3 day itineraries.',
    body:box('Private Varanasi tour options',
      '<p><strong>Need a complete private Varanasi tour rather than guide-only services?</strong> See our <a href="/tours/">private Varanasi tours</a>, including <a href="/tours/varanasi-tour-in-two-days/">two-day</a> and <a href="/tours/varanasi-tour-in-three-days/">three-day guided itineraries</a>. We quote guides, transport, boats and Ganga Aarti arrangements transparently for your dates.</p>')
  },
  {
    path:P.days,key:'DAYS', afterQuickAnswer:true,
    body:box('Compare private Varanasi itineraries',
      `<p><strong>Compare private Varanasi tours for two</strong></p><p>Starting totals include GST for a minimum of two guests travelling together. Hotels are extra. Choose a tour to download its photo itinerary and quote by entering your email.</p><ul>${brochureChoices}</ul><p>Staying longer? <a href="/tours/4-days-varanasi-tour/">Explore the four-day itinerary</a>.</p>`)
  }
];

// Place relevant links in editorial/itinerary contexts, not the global navigation or footer.
// A source already linking to a target is left alone: avoid repetition and link stuffing.
const donors = [
  ['tours/ayodhya-tour-in-one-day/index.html', P.wheelchair, 'Ayodhya Ram Mandir wheelchair assistance', 'Travelling with a guest who cannot comfortably walk the temple approach? Read our practical wheelchair and assistance guide before planning darshan.'],
  ['tours/ayodhya-tour-in-two-days/index.html', P.wheelchair, 'wheelchair assistance for Ayodhya temple visits', 'Plan a comfortable private visit for parents or guests with limited mobility.'],
  ['tours/ayodhya-tour-in-three-days/index.html', P.wheelchair, 'Ayodhya wheelchair arrangements', 'Check how temple-counter assistance differs from full-day sightseeing support.'],
  ['tours/5-days-varanasi-ayodhya-tour-1/index.html', P.wheelchair, 'Ram Mandir wheelchair access advice', 'If anyone in your group has reduced mobility, plan the Ayodhya temple approach early.'],
  ['blogs/post/varanasi-prayagraj-ayodhya-itinerary/index.html', P.wheelchair, 'Ayodhya wheelchair assistance guide', 'Consider temple wheelchair procedures and comfortable walking distances when travelling with parents.'],

  ['blogs/post/best-time-to-visit-varanasi/index.html', P.december, 'Varanasi in December travel guide', 'See winter fog, sunrise and private itinerary planning before booking.'],
  ['blogs/post/where-to-stay-in-varanasi/index.html', P.december, 'Varanasi in December planning guide', 'Use practical winter advice when choosing riverfront or road-access hotels.'],
  ['tours/varanasi-tour-in-two-days/index.html', P.december, 'Visiting Varanasi in December', 'Check winter clothing, fog and boat timing before choosing your tour dates.'],
  ['tours/varanasi-tour-in-three-days/index.html', P.december, 'December weather and three-day itinerary', 'See how to plan the river, temples and Sarnath around winter mornings.'],
  ['blogs/post/sunrise-boat-ride-varanasi-guide/index.html', P.december, 'December boat and weather planning', 'In winter, morning visibility can affect the best start time and river plan.'],

  ['tours/5-days-varanasi-bodhgaya-tour/index.html', P.sarnath, 'Sarnath from Varanasi visit guide', 'Give the place of the Buddha’s first sermon time before travelling to Bodh Gaya.'],
  ['tours/6-days-varanasi-bodhgaya-rajgir-nalanda-patna-tour-1/index.html', P.sarnath, 'planning a Sarnath visit', 'Read about the archaeological site, museum closure and a realistic half-day visit.'],
  ['tours/varanasi-tour-in-three-days/index.html', P.sarnath, 'Sarnath half-day visit guide', 'Read how to fit Sarnath into a relaxed three-day Varanasi tour.'],
  ['travel-guide/first-time-in-varanasi/index.html', P.sarnath, 'Sarnath excursion guide', 'Understand the Sarnath visit before fitting it into your Varanasi stay.'],

  ['tours/index.html', P.guide, 'private tour guide in Varanasi', 'Compare guide-only services with full private tours, costs and inclusions.'],
  ['blogs/post/top-things-to-do/index.html', P.guide, 'private local guide in Varanasi', 'Learn what a guided city day can include, and what it costs.'],
  ['blogs/post/Varanasi-for-Foreigners/index.html', P.guide, 'booking a private guide in Varanasi', 'Compare guide-only help with a complete guided tour.'],
  ['tours/varanasi-tour-in-one-day/index.html', P.guide, 'local guide options in Varanasi', 'See the difference between a guide-only booking and a private guided itinerary.'],

  ['blogs/post/best-time-to-visit-varanasi/index.html', P.days, 'how many days to stay in Varanasi', 'Compare practical one-, two-, three- and four-day stays.'],
  ['blogs/post/where-to-stay-in-varanasi/index.html', P.days, 'how long to stay in Varanasi', 'Match your hotel location to a practical sightseeing schedule.'],
  ['blogs/post/varanasi-in-december/index.html', P.days, 'how many days to spend in Varanasi', 'Compare stay lengths before choosing a winter programme.'],
  ['tours/4-days-varanasi-tour/index.html', P.days, 'Varanasi stay-length comparison', 'Understand the trade-offs between shorter visits and four relaxed days.'],

  // Saturday 17 October: reinforce the new seasonal and pilgrimage guides.
  ['blogs/post/varanasi-in-december/index.html', 'blogs/post/varanasi-in-january/index.html', 'Varanasi in January 2027', 'Compare fog, Ganga Aarti and private winter itineraries for the following month.'],
  ['blogs/post/best-time-to-visit-varanasi/index.html', 'blogs/post/varanasi-in-january/index.html', 'January travel planning in Varanasi', 'Prepare for cold mornings, possible fog and a practical three-day itinerary.'],
  ['tours/varanasi-tour-in-three-days/index.html', 'blogs/post/varanasi-in-january/index.html', 'Varanasi in January itinerary advice', 'See how a three-day private visit can adapt to winter river and weather conditions.'],

  ['tours/5-days-varanasi-ayodhya-tour-1/index.html', 'blogs/post/varanasi-to-ayodhya-by-road/index.html', 'Varanasi to Ayodhya by road guide', 'Check practical driving time, private car options and the Ram Mandir approach.'],
  ['blogs/post/varanasi-prayagraj-ayodhya-itinerary/index.html', 'blogs/post/varanasi-to-ayodhya-by-road/index.html', 'Varanasi–Ayodhya road transfer', 'Compare the direct Kashi–Ayodhya journey with a longer route through Prayagraj.'],
  ['tours/ayodhya-tour-in-two-days/index.html', 'blogs/post/varanasi-to-ayodhya-by-road/index.html', 'drive from Varanasi to Ayodhya', 'Plan realistic travel and temple time before choosing a one- or two-night Ayodhya stay.']
];

const hrefFor = path => '/' + path.replace(/index\.html$/,'');
const changed = [];
for (const page of priority) {
  let html = await readFile(page.path, 'utf8'); // hard failure if main priority page wasn't generated
  const before = html;
  if (page.title) html = metadata(html, page.title, page.description);
  html = addNearArticleStart(html, page.key, page.body, page.afterQuickAnswer);
  html = ensureStyle(html);
  if (html !== before) { await writeFile(page.path, html); changed.push(page.path); }
}

const grouped = new Map();
for (const [source,target,label,reason] of donors) {
  if (!grouped.has(source)) grouped.set(source, []);
  grouped.get(source).push({ target, label, reason });
}
for (const [source, links] of grouped) {
  let html = await readFile(source,'utf8');
  const marker = '<!-- TV_SEO_OCT26_INBOUND_START -->';
  if (html.includes(marker)) continue;
  const bodyBeforeFooter = html.split(/<footer\b/i)[0];
  const needed = links.filter(link => !bodyBeforeFooter.includes(`href="${hrefFor(link.target)}"`));
  if (!needed.length) continue;
  const copy = needed.map(({target,label,reason})=>`<p><a href="${hrefFor(target)}">${label}</a> — ${reason}</p>`).join('');
  const block = marker+'\n'+box('Related practical travel advice',copy)+'\n<!-- TV_SEO_OCT26_INBOUND_END -->\n';
  if (html.includes('<!-- TV_INTERNAL_LINKS_START -->')) {
    html = html.replace('<!-- TV_INTERNAL_LINKS_START -->',block+'<!-- TV_INTERNAL_LINKS_START -->');
  } else if (/<footer\b/i.test(html)) {
    html = html.replace(/<footer\b/i,block+'<footer');
  } else throw new Error('Cannot find link placement for '+source);
  html = ensureStyle(html);
  await writeFile(source,html);
  changed.push(source);
}
console.log('17 Oct targeted SEO: updated '+changed.length+' files; priority pages and contextual links: '+changed.join(', '));
