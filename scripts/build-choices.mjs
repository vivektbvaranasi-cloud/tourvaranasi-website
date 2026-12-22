import { international } from './international.mjs';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { choices, comparePath } from './route-choices.mjs';
import { plans } from './place-plans.mjs';
import { formatTourPrice } from './tour-rate.mjs';
import { rates, site } from './schema-pages.mjs';

const css = '<link rel="stylesheet" href="/assets/css/route-choices.css"/>';
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const meta = node => '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...node}).replaceAll('<','\\u003c')+'</script>';
const email = '<a class="rc-email" href="mailto:tours@tourvaranasi.com">Email for a private quote</a>';
const images = {pilgrimage:'prayagraj',buddhist:'bodh-gaya',braj:'agra'};
const route = slug => '/tours/'+slug+'/';

function comparison(key, group, photo) {
  const rows = group.options.map(([slug,label,fit,detail]) => {
    const path = route(slug);
    const item = rates.get(path);
    if (!item) throw Error('Tour not in catalogue: '+path);
    const price = item.price === null ? '<strong>Tailored quote</strong><small>Send dates and group size</small>' :
      '<strong>From ₹'+formatTourPrice(path)+' per person</strong><small>From ₹'+formatTourPrice(path,2)+' for two</small>';
    return `<article class="rc-row"><div><h3>${esc(label)}</h3><div class="rc-price">${price}</div></div><div><p>${esc(fit)}</p><p>${esc(detail)}</p><details><summary>What the quote covers</summary><p>${esc(item.includes)}</p><p>${esc(item.extras)}</p></details></div><a href="${path}" aria-label="View itinerary for ${esc(label)}">View itinerary →</a></article>`;
  }).join('');
  const spots = Object.entries(plans).filter(([,p])=>p[1]===key).map(([id])=>id);
  if (key==='pilgrimage') spots.unshift('varanasi','ayodhya');
  if (key==='deoghar') spots.push('varanasi');
  if (key==='buddhist') spots.unshift('varanasi');
  const hubs = spots.map(id=>'<a href="/destinations/'+id+'/">'+plans[id][0]+'</a>').join('');
  const note = group.options.some(([slug])=>rates.get(route(slug)).price!==null)
    ? 'Starting prices include GST for a minimum of two guests. Hotels and meals are extra. Confirm your dates for festival supplements and availability.'
    : 'Both journeys are quoted individually. Include your dates and group size so we can check local transport and any rail arrangements.';
  return `<main><div class="breadcrumbs"><a href="/">Home</a> / <a href="/tours/">Tours</a> / ${esc(group.short)}</div>
  <div class="rc-wrap">
    <header class="rc-cover"><div><div class="rc-kicker">Compare private tours</div><h1>${esc(group.title)}</h1><p>${esc(group.lead)}</p></div><img src="${photo}" alt="" fetchpriority="high"></header>
    <section class="rc-options"><h2>Which itinerary fits?</h2><p>${note}</p>${rows}</section>
    <section class="rc-advice"><div><h2>${esc(group.question)}</h2><p>${esc(group.answer)}</p></div><div>${email}<p>Include your dates, group size and arrival and departure times.</p></div></section>
    <nav class="rc-links" aria-label="Destination guides"><strong>Explore the stops</strong>${hubs}</nav>
    <a href="/tours/#compare-routes">See all tour comparisons →</a>
  </div></main>`;
}

export function buildChoices(shell, places) {
  let xml = readFileSync('sitemap.xml','utf8');
  function save(path, name, description, photo, content, type) {
    mkdirSync('.'+path,{recursive:true});
    const url = site+path;
    const schema = meta({'@type':type,url,name,description, image:site+photo});
    writeFileSync('.'+path+'index.html',shell(type==='TouristDestination' ? 'Prayagraj Travel Guide | Sangam, Day Trips and Overnight Stays' : name,description,url,photo,content,css+schema));
    if (!xml.includes('<loc>'+url+'</loc>')) xml=xml.replace('</urlset>','  <url><loc>'+url+'</loc><lastmod>2026-12-22</lastmod></url>\n</urlset>');
  }
  const sangam = places.find(p=>p.slug==='prayagraj');
  const prayagraj = `<main><div class="breadcrumbs"><a href="/">Home</a> / <a href="/journeys-beyond-varanasi/">Destinations</a> / Prayagraj</div>
  <section class="destination-detail-hero" style="background-image:url('${sangam.card}')"><div class="destination-hero-inner"><div class="eyebrow">Uttar Pradesh · Triveni Sangam</div><h1>Prayagraj</h1><p>Plan the river visit around the people travelling with you and the city you need to reach next.</p></div></section>
  <section class="section narrow prose"><h2>Planning a family visit to the Sangam</h2>
  <p>Start by deciding what each person wants to do at the confluence. Someone may want to take a boat for prayer while another prefers to wait on shore. If you plan to bathe, make time for changing and returning to the car before the next visit. Agree on a meeting point with the guide while the group is together.</p>
  <h3>From the car to the water</h3><p>The distance from the vehicle to the boarding point can change with river conditions and access restrictions. Let us know if anyone needs a steady hand stepping into a boat, has difficulty crossing uneven ground or cannot manage a long walk. We can check the approach before you leave the hotel. If boating is suspended, discuss a shore visit with the guide.</p>
  <h3>After the river</h3><p>For a short pilgrimage visit, give Bade Hanuman Ji priority and decide on Alopi Devi once you know how much time remains. For family history and architecture, choose between Anand Bhavan and the gardens at Khusro Bagh. Check the opening day before making a museum your only afternoon plan.</p>
  <h3>Where will your luggage be?</h3><p>On a through journey, tell us how many large bags you have alongside the passenger count. Keep a small bag with dry clothes and essentials accessible. If leaving by train, send the exact station name and departure time so we can work backwards from the platform arrival.</p></section>
  <section class="section"><h2>Private routes through Prayagraj</h2><div class="destination-tour-grid">${choices.pilgrimage.options.filter(([slug])=>!slug.startsWith('5-')).map(([slug,title,desc])=>`<a class="destination-tour-card" href="${route(slug)}"><h3>${esc(title)}</h3><p>${esc(desc)}</p><span>View itinerary →</span></a>`).join('')}</div><p>${email}</p></section></main>`;
  save(sangam.url,'Prayagraj','Plan a Sangam visit from Varanasi, a stop on the way to Ayodhya or an overnight stay. Compare routes, boat access and onward travel.',sangam.card,prayagraj,'TouristDestination');
  for (const [key,group] of Object.entries(choices)) {
    const place = places.find(p=>p.slug===(images[key]||key));
    const photo = place.hero || place.card;
    save(comparePath(key),group.title,group.lead,photo,comparison(key,group,photo),'CollectionPage');
  }
  international(save);
  writeFileSync('sitemap.xml',xml);
}
