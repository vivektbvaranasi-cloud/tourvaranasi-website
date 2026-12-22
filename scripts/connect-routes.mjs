// Match the article slug, never words from the shared navigation or footer.
import { readFileSync, writeFileSync } from 'node:fs';
import { choices, comparePath } from './route-choices.mjs';
import { plans } from './place-plans.mjs';
import { site, rates } from './schema-pages.mjs';

const paths = new Set([...readFileSync('sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1].slice(site.length)));
const article = /^\/(?:blogs\/post|travel-guide)\/([^/]+)\/$/;
const guides = new Map();
const file = path => '.'+path+'index.html';
const read = path => readFileSync(file(path),'utf8');
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const link = (path,title) => {
  if (!paths.has(path.split('#')[0])) throw Error('Missing planning route '+path);
  return '<a href="'+path+'">'+esc(title)+'</a>';
};
const compare = key => link(comparePath(key),'Compare '+choices[key].short);
const region = key => link('/destinations/'+key+'/',plans[key][0]+' travel guide');
const marker = /<!-- TV_INTERNAL_LINKS_START -->[\s\S]*?<!-- TV_INTERNAL_LINKS_END -->/;
const style = '/assets/css/route-choices.css';
function save(path,html) {
  if (!html.includes(style)) html=html.replace('</head>','<link rel="stylesheet" href="'+style+'"></head>');
  writeFileSync(file(path),html);
}
for (const path of paths) {
  const slug = path.match(article)?.[1];
  if (!slug) continue;
  const title = read(path).match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)[1].replace(/<[^>]*>/g,'').replaceAll('&amp;','&').trim();
  guides.set(slug,{path,title});
}
function guide(slug) {
  const entry = guides.get(slug);
  if (!entry) throw Error('Unknown guide '+slug);
  return link(entry.path,entry.title);
}
const places = [
  [/deoghar|baidyanath/,'deoghar'], [/lucknow/,'lucknow'], [/agra-one/,'agra'], [/delhi-gateway/,'delhi'],
  [/banke-bihari/,'vrindavan'], [/mathura/,'mathura'], [/kushinagar/,'kushinagar'], [/lumbini/,'lumbini'],
  [/rajgir/,'rajgir'], [/bodh-?gaya|buddhist/,'bodh-gaya'], [/prayagraj|triveni/,'prayagraj'],
  [/ayodhya|saryu/,'ayodhya'], [/varanasi|banaras|kashi|aarti|ghat|sarnath|top-things|brijrama/i,'varanasi']
];
const priorities = [
  [/sarnath/,'varanasi-sarnath-tour'], [/sunrise|private-boat|subah-e/,'varanasi-boat-ride'],
  [/ganga-aarti|tilak-prasad/,'evening-prayer-ceremony'], [/kashi-vishwanath/,'varanasi-city-tour-package'],
  [/womens-group|senior-citizens|with-children/,'varanasi-tour-in-three-days'],
  [/prayag-ghat|varanasi-food/,'varanasi-walking-tour']
];
function destination(slug) {
  const id = places.find(([pattern])=>pattern.test(slug))?.[1];
  if (!id) throw Error('Select a destination for '+slug);
  return id;
}
function trip(slug,id,key) {
  const options = choices[key].options;
  if (key==='varanasi') return priorities.find(([re])=>re.test(slug))?.[1] || options[1][0];
  if (key==='braj') return options[0][0];
  if (key==='buddhist') return options[({rajgir:2,kushinagar:3,lumbini:4})[id] ?? 1][0];
  if (key==='pilgrimage') return options[/to-ayodhya-by-road/.test(slug)?1:/itinerary|ayodhya/.test(slug)?2:0][0];
  if (key==='deoghar') return options[slug.includes('vande')?1:0][0];
  return options[slug.includes('one-day')?0:1][0];
}
const auto = /id="continue-planning">(?:Plan the sacred North India route|Combine Sarnath with Varanasi|Continue into the Buddhist circuit|Plan the evening Aarti properly|Choose the right Varanasi itinerary|Plan the Ganges experience in context)<\/h2>/;
const nav = links => '<nav class="rc-path" aria-label="Related trip options">'+links.join('')+'</nav>';
const original = html => html.replace(/<nav class="rc-path"[\s\S]*?<\/nav>/g,'');
const heading = /<div class="tv-planning-head">[\s\S]*?<\/p>/;
for (const [slug,{path}] of guides) {
  const id = destination(slug);
  const [city,group,,,,related] = plans[id];
  const key = slug==='varanasi-to-ayodhya-by-road' ? 'pilgrimage' : group;
  const tour = '/tours/'+trip(slug,id,key)+'/';
  const itinerary = link(tour,rates.get(tour).title);
  let html = original(read(path));
  const another = related.find(s=>s!==slug && !html.includes('href="'+guides.get(s).path+'"')) || related.find(s=>s!==slug);
  const links = [region(id),compare(key)];
  if (['Varanasi-for-Foreigners','first-time-in-varanasi'].includes(slug)) links.push(link('/international/','Visiting from abroad'));
  if (slug==='varanasi-tour-for-senior-citizens') links.push(link('/international/senior-travellers/','Hotel access for parents'));
  if (slug==='buddhist-circuit-from-varanasi') links.push(link('/international/buddhist-pilgrims/','Group pilgrimage planning'));
  if (auto.test(html)) {
    // Replace broad, mismatched defaults while keeping custom panels and tour-builder shortcuts.
    const builder = html.match(marker)?.[0].match(/<a data-tour-builder [^>]*>.*?<\/a>/)?.[0] || '';
    html = html.replace(marker, () => '<!-- TV_INTERNAL_LINKS_START --><section class="tv-planning" aria-labelledby="continue-planning"><div class="tv-planning-shell"><div class="tv-planning-head"><h2 id="continue-planning">Plan your visit to '+city+'</h2><p>Explore the area or choose a private itinerary.</p>'+nav([...links,guide(another),itinerary])+builder+'</div></div></section><!-- TV_INTERNAL_LINKS_END -->');
  } else {
    if (!html.includes('href="'+tour+'"') && !html.includes('href="'+tour+'#')) links.push(itinerary);
    if (!html.match(heading)) throw Error('Missing planning section '+path);
    html = html.replace(heading,part=>part+nav(links));
  }
  if (!html.includes('class="rc-path"')) throw Error('Missing trip links '+path);
  save(path,html);
}
for (const [id,[city,key,question,first,second,related]] of Object.entries(plans)) {
  const path = '/destinations/'+id+'/';
  const html = read(path).replace(marker,'').replace(/<section class="rc-plan"[\s\S]*?<\/section>/g,'');
  const near = {rajgir:'nalanda',nalanda:'rajgir',lumbini:'kushinagar',kushinagar:'lumbini',mathura:'vrindavan',vrindavan:'mathura',agra:'delhi',delhi:'agra'};
  const links = [compare(key),...related.map(guide)];
  if (near[id]) links.push(region(near[id]));
  if (['ayodhya','varanasi'].includes(id)) links.push(compare('pilgrimage'));
  const content = '<section class="rc-plan" aria-label="Planning your visit"><div><div class="rc-kicker">Local planning advice</div><h2>'+esc(question)+'</h2><p>'+esc(first)+'</p><p>'+esc(second)+'</p></div><nav aria-label="'+city+' guides and tours">'+links.join('')+'</nav></section>';
  if (!html.includes('class="destination-detail-hero"')) throw Error(path);
  save(path,html.replace(/<section class="destination-detail-hero"[\s\S]*?<\/section>/,part=>part+content));
}
for (const [key,group] of Object.entries(choices)) {
  const path = comparePath(key);
  save(path,read(path).replace(marker,''));
  for (const [slug] of group.options) {
    const tripPath = '/tours/'+slug+'/';
    const html = original(read(tripPath));
    const body = html.replace(heading,part=>part+nav([compare(key)]));
    if (!body.includes('class="rc-path"')) throw Error('No comparison on '+tripPath);
    save(tripPath,body);
  }
}
const hub='/tours/';
const menu='<section id="compare-routes" class="rc-index"><div class="rc-kicker">Compare private tours</div><h2>How much time do you have?</h2><nav aria-label="Tour comparisons">'+Object.entries(choices).map(([key,g])=>link(comparePath(key),g.short)).join('')+'</nav></section>';
const tours=read(hub).replace(/<section id="compare-routes"[\s\S]*?<\/section>/g,'');
if (!tours.includes('<section class="varanasi">')) throw Error('Missing tour directory');
save(hub,tours.replace('<section class="varanasi">',menu+'<section class="varanasi">'));
console.log('Planning links:',guides.size,'guides,',Object.keys(plans).length,'destinations,',Object.keys(choices).length,'comparisons');
