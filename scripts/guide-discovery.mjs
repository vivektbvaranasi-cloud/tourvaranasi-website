// Apply after tour pricing and itinerary downloads, while the build still has
// the finished article text and original recommendation blocks available.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const article = slug => '/blogs/post/' + slug + '/';
const pages = new Map();
const originals = new Map();
const pathFor = url => join(process.cwd(), url, 'index.html');
function readPage(url) {
  if (!pages.has(url)) {
    const html = readFileSync(pathFor(url), 'utf8');
    pages.set(url, html);
    originals.set(url, html);
  }
  return pages.get(url);
}

// A bare phrase becomes a link in place. A sentence with [brackets] is
// appended to the matching paragraph, with only the bracketed words linked.
const links = [
  ['destinations/agra', 'the Taj can be seen across the Yamuna', 'agra-one-day',
    'For a short stay, see [how to fit the Taj Mahal and Agra Fort into one day].'],
  ['destinations/ayodhya', 'vehicle access near the main sacred zone', 'first-time-in-ayodhya'],
  ['destinations/ayodhya', 'Ram Janmabhoomi is naturally', 'ayodhya-ram-mandir-darshan-guide',
    'Before leaving your hotel, check [the final approach and security checks for Ram Mandir darshan].'],
  ['destinations/bodh-gaya', 'one full day for the Mahabodhi complex and wider Bodh Gaya', 'bodh-gaya-travel-guide'],
  ['destinations/bodh-gaya', 'Rajgir and Nalanda', 'rajgir-nalanda-guide'],
  ['destinations/delhi', 'arrival or departure gateway', 'delhi-gateway-sacred-north-india',
    'See [how to start a North India journey in Delhi] if you are continuing to Agra or the temples of Braj.'],
  ['destinations/lucknow', 'relaxed food experience', 'lucknow-food-walk-chowk-aminabad',
    'Our [Chowk and Aminabad food walk guide] helps you decide where to stop for a first taste of Awadh.'],
  ['destinations/lumbini', 'The monastic zone is divided', 'lumbini-one-day-itinerary-maya-devi-temple',
    'If you have one day, [plan the route from Maya Devi Temple to the monasteries] before choosing which ones to visit.'],
  ['destinations/mathura', 'Mathura and Vrindavan', 'mathura-vrindavan-two-days'],
  ['destinations/nalanda', 'Rajgir in the morning and Nalanda after lunch', 'rajgir-nalanda-guide'],
  ['destinations/varanasi', 'New Vishwanath Temple inside Banaras Hindu University', 'kashi-vishwanath-vs-bhu-temple'],
  ['destinations/varanasi', 'classical music interaction', 'classical-music-in-varanasi'],
  ['destinations/vrindavan', 'Banke Bihari Temple', 'banke-bihari-vrindavan-temples'],

  ['experiences/classical-music-varanasi', 'a public performance', 'classical-music-in-varanasi',
    'If this is your first recital, here are [a few things to listen for in a raga].'],
  ['experiences/subah-e-banaras-yoga-breakfast', 'the atmosphere around Assi', 'subah-e-banaras-assi-ghat',
    'Our [guide to the morning programme at Assi] explains when to arrive for the chants and where the music fits in.'],
  ['experiences/varanasi-photography-walk', 'the type of photography you enjoy', 'varanasi-photography-etiquette',
    'Before you set out, read [when to ask permission and when to put the camera away].'],
  ['tours/same-day-bodhgaya-tour-from-varanasi', 'This is a long road day', 'varanasi-to-bodhgaya-day-trip-cost',
    'Compare [the day trip cost and inclusions] with the option of staying overnight.'],
  ['tours/solo-tour-for-women-1', 'a known driver', 'varanasi-trip-womens-group',
    'Travelling with friends? See [how to plan a small women’s group trip].'],
  ['tours/varanasi-allahabad-tour', 'local boat toward the confluence', 'triveni-sangam-boat-ride-prayagraj'],
  ['tours/varanasi-boat-ride', 'The boarding point and route depend', 'private-boat-varanasi-group',
    'For a family outing, compare [boat sizes, seating and boarding arrangements] before choosing a boat.'],
  ['tours/varanasi-walking-tour', 'Your guide chooses the lanes', 'prayag-ghat-varanasi-walk',
    'If you would like to add a riverside section, ask about [the short walk past Prayag Ghat to Man Mandir].'],

  ['travel-guide/first-time-in-varanasi', 'For rail arrivals', 'varanasi-railway-stations-bsb-bsbs-ddu',
    'Check [which Varanasi station is on your ticket] before agreeing on a meeting point.'],
  ['blogs/post/ayodhya-itinerary-two-days', 'darshan arrangements', 'ayodhya-ram-mandir-darshan-guide'],
  ['blogs/post/bodh-gaya-travel-guide', 'The Mahabodhi Temple complex is the centre', 'bodh-gaya-meet-a-monk-mahabodhi-temple',
    'If you hope to speak with a monk, read [how to request an introduction at Mahabodhi Temple].'],
  ['blogs/post/bodh-gaya-travel-guide', 'continuing to Rajgir and Nalanda', 'rajgir-nalanda-guide'],
  ['blogs/post/ganga-aarti-varanasi-guide', 'Aarti is a Hindu ritual', 'tilak-prasad-aarti-varanasi',
    'Our [guide to tilak, prasad and aarti] explains what to do if someone offers you a blessing.'],
  ['blogs/post/how-many-days-in-varanasi', 'families with young children', 'varanasi-with-children'],
  ['blogs/post/kashi-vishwanath-temple-darshan-guide', 'current Mangala Aarti procedure', 'kashi-vishwanath-mangla-aarti-booking'],
  ['blogs/post/kashi-vishwanath-temple-darshan-guide', 'a dedicated old-city visit', 'kashi-vishwanath-vs-bhu-temple',
    'Before you share a map pin, check [which Vishwanath temple you want to visit] as the one on the BHU campus has a different approach.'],
  ['blogs/post/kushinagar-lumbini-guide', 'Maya Devi Temple', 'lumbini-one-day-itinerary-maya-devi-temple'],
  ['blogs/post/prayagraj-one-day-guide', 'private boat to the Sangam point', 'triveni-sangam-boat-ride-prayagraj'],
  ['blogs/post/sunrise-boat-ride-varanasi-guide', 'A private boat gives you more control', 'private-boat-varanasi-group',
    'For several generations travelling together, [choose a boat that everyone can board comfortably].'],
  ['blogs/post/Varanasi-for-Foreigners', 'clothing that covers shoulders and knees', 'what-to-wear-in-varanasi'],
  ['blogs/post/Varanasi-for-Foreigners', 'travelling with children', 'varanasi-with-children'],
  ['blogs/post/varanasi-tour-cost-2026', 'the number of guests, travel dates', '/tours/',
    'For a complete itinerary, [compare the starting prices of our private tours].'],
  ['blogs/post/varanasi-tour-cost-2026', 'boat’s capacity, duration, boarding point and configuration', 'private-boat-varanasi-group'],
  ['blogs/post/first-time-in-ayodhya', 'The Ram Mandir is the principal pilgrimage focus', 'ayodhya-ram-mandir-darshan-guide',
    'Allow time for [the walk and security checks before darshan].'],
  ['blogs/post/where-to-stay-in-varanasi', 'Some hotels have a view towards the Ganges', 'overnight-cruise-stay-varanasi',
    'If you would like to sleep on the water, check [which cruises offer an overnight stay in Varanasi].'],
];

function addLink([source, phrase, target, sentence]) {
  const url = '/' + source + '/';
  const href = target.startsWith('/') ? target : article(target);
  const html = readPage(url);
  readPage(href); // Refuse a dangling link if a target moves.
  const body = html.replace(/<(header|footer|nav)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  if (url === href || body.includes('href="' + href + '"')) return;
  const link = '<a href="' + href + '">$1</a>';
  let matched = false;
  const next = html.replace(/<p\b[^>]*>[\s\S]*?<\/p>/gi, paragraph => {
    if (matched || !paragraph.includes(phrase)) return paragraph;
    // Match exact text nodes only. Avoid attributes, embedded links and tags.
    const pieces = paragraph.split(/(<a\b[^>]*>[\s\S]*?<\/a>|<[^>]+>)/gi);
    const i = pieces.findIndex((piece, index) => index % 2 === 0 && piece.includes(phrase));
    if (i < 0) return paragraph;
    matched = true;
    if (sentence) {
      return paragraph.slice(0, -4) + ' ' + sentence.replace(/\[([^\]]+)\]/, link) + '</p>';
    }
    pieces[i] = pieces[i].replace(phrase, link.replace('$1', phrase));
    return pieces.join('');
  });
  if (!matched) console.warn('Guide discovery: review paragraph on ' + url + ' for ' + href);
  if (next !== html) pages.set(url, next);
}

for (const row of links) addLink(row);

// Replace only generic, automatically selected panels. Bespoke recommendations
// written for individual itineraries take precedence. Keep any retained priced
// card intact so its current fee and per-guest terms remain in sync.
const guides = {
  stay: ['where-to-stay-in-varanasi', 'Choosing a neighbourhood', 'Compare the riverside lanes with hotels a car can reach directly.'],
  clothes: ['what-to-wear-in-varanasi', 'What to wear in Varanasi', 'Pack for the weather, temple visits and the walk down to the river.'],
  ritual: ['tilak-prasad-aarti-varanasi', 'Tilak, prasad and aarti', 'What to expect at a shrine and how to respond to an offering.'],
  music: ['classical-music-in-varanasi', 'Listening to a morning raga', 'Follow a recital and find other places to hear music in Banaras.'],
  food: ['varanasi-food-guide', 'Breakfast in the lanes', 'Start with kachori and sabzi and leave room for something sweet.'],
  assi: ['subah-e-banaras-assi-ghat', 'First light at Assi Ghat', 'Follow the dawn programme from the first chants through yoga and breakfast.'],
  photos: ['varanasi-photography-etiquette', 'Photographs on the ghats', 'Recognise a private moment and know when to ask before taking a picture.'],
  prayag: ['prayag-ghat-varanasi-walk', 'The walk to Prayag Ghat', 'Find the signs between Shitala and Man Mandir on the central riverfront.'],
  boat: ['sunrise-boat-ride-varanasi-guide', 'The ghats at sunrise', 'See how the route, the season and river levels shape the view from a boat.'],
  group: ['private-boat-varanasi-group', 'Choosing a private boat', 'Compare the seating, boarding arrangements and cost for your group.'],
  days: ['how-many-days-in-varanasi', 'How long to stay', 'Work out how much sightseeing fits between arrival and departure.'],
  prices: ['varanasi-tour-cost-2026', 'Planning a trip budget', 'Separate shared costs for a car or boat from charges for each traveller.'],
  rail: ['varanasi-railway-stations-bsb-bsbs-ddu', 'Arriving by train', 'Check your station code and agree on a pickup point before you travel.'],
  airport: ['varanasi-airport-to-ghats-hotels-guide', 'From the airport to the ghats', 'Check how far your car can go and who will help with luggage.'],
  palace: ['brijrama-palace-varanasi', 'Riverfront hotel transfers', 'Allow for the boat transfer, luggage and steps between the jetty and your room.'],
  aarti: ['ganga-aarti-varanasi-guide', 'Evening Ganga Aarti', 'Choose a viewing position and allow time to reach it on foot.'],
  dayTrip: ['varanasi-to-prayagraj-day-tour-cost', 'Prayagraj from Varanasi', 'Check which transfers, boat arrangements and guide services the day trip includes.'],
  ayodhya: ['first-time-in-ayodhya', 'Your first visit to Ayodhya', 'Plan the walks between temples and allow time to reach the river.'],
  ayodhyaStay: ['ayodhya-itinerary-two-days', 'One night in Ayodhya', 'Pair an evening by the Saryu with a full morning for darshan.'],
  route: ['varanasi-prayagraj-ayodhya-itinerary', 'A three-city itinerary', 'Decide where Prayagraj fits between Varanasi and Ayodhya.'],
};

const sarnath = 'Combine Sarnath with Varanasi';
const circuit = 'Plan the sacred North India route';
const evening = 'Plan the evening Aarti properly';
// Source path, old automatic heading, heading, introduction, guide keys,
// and optional existing cards to retain by exact URL.
const panels = [
  ['tours/varanasi-walking-tour', circuit, 'A morning in the old city',
    'Choose a breakfast stop and decide where a photograph would be appropriate.', ['food', 'photos']],
  ['tours/solo-tour-for-women-1', circuit, 'Plan your first day in Varanasi',
    'Start with the journey to your hotel and a neighbourhood you will enjoy exploring on foot.', ['stay', 'airport']],
  ['experiences/subah-e-banaras-yoga-breakfast', circuit, 'What to listen for and where to eat',
    'Follow the music at Assi and choose something to try after yoga.', ['music', 'food']],
  ['experiences/varanasi-photography-walk', circuit, 'Choose a riverfront viewpoint',
    'Compare a walk along the steps with a view back towards the city from the water.', ['prayag', 'boat']],
  ['experiences/classical-music-varanasi', circuit, 'Music and worship by the Ganga',
    'Make room for the morning recital at Assi or an evening of prayer at Dashashwamedh.', ['assi', 'aarti']],
  ['blogs/post/kashi-vishwanath-mangla-aarti-booking', evening, 'Before your early temple visit',
    'Choose a hotel with a practical approach before dawn and pack for the walk.', ['stay', 'clothes'], '/tours/varanasi-tour-in-two-days/'],
  ['blogs/post/Varanasi-for-Foreigners', evening, 'Local customs on a first visit',
    'A little preparation helps with the moments when a welcome or a ritual catches you by surprise.', ['ritual', 'photos']],
  ['blogs/post/kashi-vishwanath-temple-darshan-guide', sarnath, 'Getting ready for darshan',
    'Decide what to wear and learn about the offerings you may receive.', ['clothes', 'ritual']],
  ['blogs/post/varanasi-tour-cost-2026', sarnath, 'Build a budget around your stay',
    'Choose how many days to allow and check how the location of your hotel affects transfers.', ['days', 'stay']],
  ['blogs/post/varanasi-experience-prices', sarnath, 'From individual outings to a full itinerary',
    'Compare daily costs and decide what you would like to do each morning.', ['prices', 'days']],
  ['blogs/post/varanasi-food-guide', sarnath, 'A morning walk before breakfast',
    'Choose between a dawn recital at Assi and a short walk through the central ghats.', ['assi', 'prayag']],
  ['blogs/post/sunrise-boat-ride-varanasi-guide', sarnath, 'Another way to see the ghats',
    'Spend a morning on the bank and choose a respectful place to take photographs.', ['assi', 'photos']],
  ['blogs/post/where-to-stay-in-varanasi', sarnath, 'Plan the final stretch to your hotel',
    'Work out where the car can meet you and what happens to your luggage on the way to the river.', ['airport', 'rail']],
  ['blogs/post/varanasi-railway-stations-bsb-bsbs-ddu', 'Plan the Ganges experience in context', 'After the train arrives',
    'Check your hotel transfer and how much time you have left for sightseeing.', ['palace', 'days']],
  ['blogs/post/overnight-cruise-stay-varanasi', sarnath, 'Other ways to spend time on the river',
    'Consider a stay by the ghats or a private outing for your group.', ['palace', 'group']],
  ['blogs/post/prayagraj-one-day-guide', circuit, 'Fitting Prayagraj into your visit',
    'Compare a return trip from Varanasi with a day that continues to Ayodhya.', ['dayTrip', 'ayodhya']],
  ['blogs/post/triveni-sangam-boat-ride-prayagraj', circuit, 'Beyond the Sangam',
    'Decide where to spend the night and what to cover if you continue to Ayodhya.', ['route', 'ayodhya']],
  ['blogs/post/ayodhya-ram-mandir-darshan-guide', circuit, 'After your visit to Ram Mandir',
    'Choose nearby temples for the afternoon and leave enough time for the Saryu riverfront.', ['ayodhya', 'ayodhyaStay']],
];

const generatedPanel = /<!-- TV_INTERNAL_LINKS_START -->[\s\S]*?<!-- TV_INTERNAL_LINKS_END -->/;
function guideCard(key) {
  const [slug, title, detail] = guides[key];
  const href = article(slug);
  readPage(href);
  return '<a class="tv-planning-card" href="' + href + '"><span class="tv-planning-meta">Planning guide</span><h3>' +
    title + '</h3><p>' + detail + '</p><span class="tv-planning-link">Read guide <span aria-hidden="true">→</span></span></a>';
}
for (const [source, previous, title, intro, keys, keep] of panels) {
  const url = '/' + source + '/';
  const html = readPage(url);
  const body = html.replace(generatedPanel, '');
  const next = html.replace(generatedPanel, panel => {
    const heading = '<h2 id="continue-planning">' + previous + '</h2>';
    if (!panel.includes(heading)) return panel;
    const cards = keys.filter(key => !body.includes('href="' + article(guides[key][0]) + '"')).map(guideCard);
    for (const [card, href] of panel.matchAll(/<a class="tv-planning-card" href="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)) {
      if (href === keep || href === '/service-standards/') cards.push(card);
    }
    if (cards.length < 2) return panel;
    return panel.replace(/<h2 id="continue-planning">[\s\S]*?<\/p>/, '<h2 id="continue-planning">' + title + '</h2><p>' + intro + '</p>')
      .replace(/<div class="tv-planning-grid">[\s\S]*?<\/div>/, '<div class="tv-planning-grid">' + cards.slice(0, 3).join('') + '</div>');
  });
  pages.set(url, next);
}

// The transfer guide has its own hand-picked hotel panel, plus an automatic
// second panel about a distant pilgrimage circuit. Retain the original panel.
const airport = article('varanasi-airport-to-ghats-hotels-guide');
const airportPage = readPage(airport);
if (airportPage.includes('id="airport-hotel-planning"') && airportPage.match(generatedPanel)?.[0].includes(circuit)) {
  pages.set(airport, airportPage.replace(generatedPanel, ''));
}

for (const [url, html] of pages) {
  const file = pathFor(url);
  if (originals.get(url) !== html) writeFileSync(file, html);
}
