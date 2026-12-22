import { quote } from './verified-reviews.mjs';

const pages = [
  {
    slug:'uk', label:'From the UK', title:'Varanasi from the UK after Delhi and Agra',
    lead:'If you are adding Varanasi to a Golden Triangle holiday, save one full day between your inbound journey and the flight back to Delhi.',
    photo:'varanasi-boat-at-dawn', review:1,
    sections:[
      ['One night or two?', 'Imagine arriving from Agra in the afternoon and leaving for Delhi before lunch the next day. You have one evening for Ganga Aarti and one morning for the ghats. A delayed train or a pause in river services could cost you one of those experiences. A second night gives you another chance.'],
      ['A two-night extension', 'On arrival, leave bags at the hotel and meet your guide for a short walk to the river if time allows. The following morning, start with a boat if operating, then walk the lanes before breakfast. Take a break and spend the afternoon at Sarnath. Keep the second evening for Aarti if you missed it on arrival.'],
      ['Connecting back to the UK', 'Send the local date and time of the Delhi departure as well as your Varanasi flight details. A London flight just after midnight means you need to be in Delhi the previous evening. Highlight separate tickets so the team can plan a more generous return margin.']
    ],
    ask:'Include your last Golden Triangle stop and the local date of your flight home.',
    link:['/compare/varanasi/','Compare one to four days']
  },
  {
    slug:'usa', label:'From the USA', title:'Planning your first days in Varanasi from the USA',
    lead:'Use the Indian arrival date on your ticket when arranging pickup. Keep a late arrival simple and choose the first sunrise you can comfortably manage.',
    photo:'varanasi-airport', review:6,
    sections:[
      ['Which night should I reserve?', 'For a 1 am arrival on 12 February, tell the hotel you want access immediately after landing. Ask it to confirm a room held from the night of 11 February and to record your late check-in. Booking only from the 12th can leave a gap before daytime check-in.'],
      ['Choose a first day you can enjoy', 'After an overnight connection, try a late breakfast and a guided neighbourhood walk. If you feel rested, continue to the river for evening Aarti. Save the sunrise boat for the next morning. With only one night in town, choose between a dawn start and a slower morning before booking both outings.'],
      ['When your party arrives separately', 'If relatives are flying in from another US city or joining by train, list each arrival in India time. Choose a hotel lobby as the first shared meeting point. Ask for separate transfer costs and one joint sightseeing quote so you can see what each arrival adds.']
    ],
    ask:'Write the month in words and list local arrival times, baggage count and the first activity you want to share.',
    link:['/travel-guide/first-time-in-varanasi/','First visit to Varanasi']
  },
  {
    slug:'australia', label:'From Australia', title:'Varanasi on an India holiday from Australia',
    lead:'For a short visit between flights, compare the time you can actually spend by the Ganga with the time needed to reach your hotel and return to the airport.',
    photo:'varanasi-colourful-ghats', review:3,
    sections:[
      ['A worked stopover from Australia', 'Suppose your onward connection brings you into Varanasi at 4 pm on Friday and you fly out at 10 am on Sunday. Saturday is your only full day. A riverfront room can be memorable, but ask how bags will get from the last vehicle point to reception before committing to it.'],
      ['Friday evening or Saturday evening?', 'Treat Friday as a chance to settle in. On Saturday take a sunrise boat if available, return for breakfast, then choose either Sarnath or a longer old-city walk. Keep the evening for Dashashwamedh Ghat. On Sunday arrange a direct transfer, with luggage collection agreed the night before.'],
      ['If you can add one more morning', 'Travellers continuing to South India or returning through a hub for Australia can compare a later flight with an extra night. If textiles matter to you, use the extra morning for a planned weaving visit and ask how long the walk to the workshop takes.']
    ],
    ask:'Share both Varanasi flight times, the onward city and whether the hotel is already booked.',
    link:['/tours/varanasi-tour-in-three-days/','Three-day itinerary']
  },
  {
    slug:'nri-families', label:'NRI families', title:'Planning a Varanasi reunion for an NRI family',
    lead:'Start with the one visit everyone wants to make together. Build the rest around separate arrivals, family commitments and the pace of the oldest traveller.',
    photo:'varanasi-aarti-lights', review:2,
    sections:[
      ['One family, several pickups', 'For example, two guests may arrive at Varanasi airport while four relatives come by train. Send the station name exactly as printed on the ticket. Agree who will meet each arrival, who will check in first and which family member can approve changes.'],
      ['Keep the shared morning free', 'If Kashi Vishwanath is the priority, leave a morning open after everyone arrives. Confirm current entry arrangements before promising relatives a specific time. Agree a meeting place for anyone sitting out the visit and plan breakfast together afterwards.'],
      ['Adding Ayodhya', 'If part of the family flies home early, complete the shared Varanasi visits before the others travel on. Ask for two totals covering the shared days and the onward journey separately. Recheck the vehicle size once you know who is continuing and how many suitcases remain.']
    ],
    ask:'List arrivals by group, adults and children, your shared prayer day and who continues to Ayodhya.',
    link:['/compare/pilgrimage/','Compare pilgrimage routes']
  },
  {
    slug:'senior-travellers', label:'Travelling with parents', title:'Bringing elderly parents to Varanasi from abroad',
    lead:'Before booking a hotel, ask about the entire journey from the car door to the room. A lift inside the hotel solves only part of the access question.',
    photo:'varanasi-boat-detail', review:4,
    sections:[
      ['Three questions for reception', 'Can a car reach the entrance at our arrival time? Are there steps before the lift or between the lift and the room? Who will meet us with luggage if traffic stops at a barrier? Ask for a photo of the approach if a parent is unsure about steps.'],
      ['Plan the return from Aarti first', 'A reserved chair covers the ceremony itself. You still need to reach it and leave with the crowd. Ask where your escort will wait, where the car can return and whether there is a seated rest point on the way. Agree on a shorter outing if the approach changes.'],
      ['If one parent skips the boat', 'A family member can stay at the hotel and meet the group at breakfast. Do not rely on a wheelchair reaching the boat or on fixed boarding conditions. Keep the next outing optional and agree who will accompany each parent if the party splits.']
    ],
    ask:'Describe comfortable walking time, manageable steps and the hotel entrance. Medical records are unnecessary.',
    link:['/travel-guide/varanasi-tour-for-senior-citizens/','A slower sightseeing plan']
  },
  {
    slug:'solo-women', label:'Women travelling solo', title:'A first solo visit to Varanasi for women',
    lead:'Arrange your first pickup, the end of your evening walk and the next morning’s meeting point in writing before you arrive.',
    photo:'varanasi-alley', review:5,
    sections:[
      ['Who meets me on arrival?', 'Ask for the meeting location, driver details and a team contact you can reach if the flight changes. Save the hotel address offline. For accommodation inside the lanes, agree who takes over from the driver and where the walk to reception begins.'],
      ['A first evening with a clear finish', 'Meet your guide in daylight for a short walk from your hotel. Pick a landmark together before approaching the ceremony. Confirm whether the guide returns with you to reception or finishes at the vehicle point. Ask about a woman guide when enquiring so availability can be checked for your dates.'],
      ['Budget for one guest', 'Ask for a written total for one person. Check which transfers, guide hours, boat arrangements and evening escort are included. If you prefer a private boat, specify this separately. A published per-person price based on two guests will not tell you the solo total.']
    ],
    ask:'Send your arrival time, preferred guide language and the point where you would like each outing to finish.',
    link:['/tours/solo-tour-for-women-1/','See the solo tour']
  },
  {
    slug:'buddhist-pilgrims', label:'Southeast Asian pilgrims', title:'Sarnath and Bodh Gaya for Southeast Asian Buddhist groups',
    lead:'Decide how much quiet time your group wants at Sarnath and the Mahabodhi Temple before adding more stops to a pilgrimage from Southeast Asia.',
    photo:'bodhgaya-mahabodhi-garden', review:7,
    sections:[
      ['Begin at Sarnath', 'If arriving in Varanasi, keep a separate morning for Dhamek Stupa and the temple area. Ask the group leader whether meditation, a teaching or a monastery visit takes priority. Confirm any meeting directly with the monastery before setting the coach departure time.'],
      ['Leave space at Bodh Gaya', 'Use the transfer day for travel and check-in. Keep the next morning for the Mahabodhi complex. For a Thai, Vietnamese or other language group, clarify whether a visiting teacher will interpret or a local language guide is needed. Confirm guide availability before relying on it.'],
      ['Choose the onward direction', 'For a teaching and study trip, consider Rajgir and Nalanda before a Patna departure. For a pilgrimage continuing towards Kushinagar, allow a separate travel day. If Lumbini is essential, flag the Nepal section when requesting the first route plan.']
    ],
    ask:'Include the number of pilgrims, monastics travelling with you, language, meal schedule and time needed for chanting.',
    link:['/compare/buddhist/','Compare Buddhist circuits']
  }
];

const root = '/international/';
const email = '<a class="rc-email" href="mailto:tours@tourvaranasi.com">Email our team for a quote</a>';
const hub = {
  title:'Visiting Varanasi from abroad',
  lead:'Plan your arrival, choose a realistic first day and share a clear pickup plan with your hotel, family or travel adviser.',
  photo:'varanasi-boat-with-gulls'
};
function cover(page) {
  const photo='/assets/images/journeys/'+page.photo+'.webp';
  const src='/.netlify/images?url='+encodeURIComponent(photo)+'&amp;fm=webp&amp;q=78&amp;w=';
  return `<header class="rc-cover"><div><div class="rc-kicker">International travel guide</div><h1>${page.title}</h1><p>${page.lead}</p>${email}</div>
    <img src="${photo}" srcset="${src}640 640w, ${src}1000 1000w" sizes="(max-width:760px) 90vw, 480px" fetchpriority="high" alt=""></header>`;
}
export function international(save) {
  for (const page of [hub,...pages]) {
    const isHub = page === hub;
    const content = isHub ? `
      <section class="rc-index"><h2>Choose your travel plans</h2><nav>${pages.map(p=>`<a href="${root}${p.slug}/">${p.label}</a>`).join('')}</nav></section>
      <section id="arrival" class="rc-advice"><div><h2>Arrival checklist to share</h2><p>Copy these questions into the email you send your hotel or travel adviser. Save the answers offline before leaving home.</p><a href="#arrival">Link to this checklist</a></div>
      <ol><li>Which local date, flight or train number and exact station should the driver use?</li><li>Who meets us, and where will they wait if we are delayed?</li><li>Can the car reach reception with our bags? If access changes, who will escort us?</li><li>When is our room available and can we leave bags earlier?</li><li>Which outing can we move if we arrive late?</li></ol></section>
      <nav class="rc-links"><a href="/blogs/post/Varanasi-for-Foreigners/">Local customs and practical tips</a><a href="/compare/varanasi/">Compare itineraries and prices</a></nav>` : `
      <article class="international-copy">${page.sections.map(([title,text])=>`<h2>${title}</h2><p>${text}</p>`).join('')}</article>
      <section class="rc-advice"><div><h2>What to include by email</h2><p>${page.ask}</p>${email}</div>
      <div class="guest-note"><strong>From a Tour Varanasi guest</strong>${quote(page.review)}<p>Individual experience. Arrangements vary by trip.</p></div></section>
      <nav class="rc-links"><a href="${page.link[0]}">${page.link[1]}</a><a href="/international/#arrival">Pickup checklist</a><a href="/reviews/">More guest reviews</a></nav>`;
    const body = `<main><div class="breadcrumbs"><a href="/">Home</a> / ${isHub?'International visitors':'<a href="/international/">International visitors</a> / '+page.label}</div>
      <div class="rc-wrap">${cover(page)}${content}<p><a href="/about-us/#operations-team">Tour Varanasi Operations Team</a> · <a href="mailto:tours@tourvaranasi.com">tours@tourvaranasi.com</a></p></div></main>`;
    save(isHub?root:root+page.slug+'/', page.title, page.lead, '/assets/images/journeys/'+page.photo+'.webp',body,isHub?'CollectionPage':'WebPage');
  }
}
