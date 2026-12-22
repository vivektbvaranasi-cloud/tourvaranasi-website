// Run after the content, photography and pricing passes, before final validation.
import { writeFileSync } from 'node:fs';
import { readPages, site, blocks, kinds, catalogue, rates } from './schema-pages.mjs';

const pages = readPages();
const home = pages.get(site+'/');
const agency = home.type('TravelAgency');
const website = home.type('WebSite');
const ref = id => ({'@id':id});
const list = items => items.map((item,i) => ({'@type':'ListItem',position:i+1,...item}));
agency.sameAs = [
  'https://www.tripadvisor.in/Attraction_Review-g297685-d10366118-Reviews-Tour_Varanasi-Varanasi_Varanasi_District_Uttar_Pradesh.html',
  'https://www.facebook.com/TourVaranasi', 'https://www.instagram.com/tourvaranasi_/'
];
for (const name of ['Lucknow','Kushinagar']) {
  if (!agency.areaServed.some(area => area.name === name)) agency.areaServed.push({'@type':'City',name});
}

function label(record) {
  const {entity,page,html} = record;
  return entity?.headline || entity?.name || page?.name ||
    html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1].replace(/<[^>]+>/g,'').replaceAll('&amp;', '&').trim();
}

// Use actual links in display order, including articles filed under /travel-guide/.
function directory(record, kind) {
  const links = new Set();
  for (const [,href] of record.body.matchAll(/<a\b[^>]*?\shref=["']([^"']+)["']/gi)) {
    const target = new URL(href,record.url);
    const url = target.origin + target.pathname;
    if (pages.get(url)?.entity?.['@type'] === kind) links.add(url);
  }
  return {'@type':'ItemList','@id':record.url+'#items',name:label(record),numberOfItems:links.size,
    itemListElement:list([...links].map(item => ({item,name:label(pages.get(item))})))};
}

function offer(record,rate) {
  // Read the displayed basis, preserving private sessions, solo rates and minimum group size.
  const summary = record.body.match(/class="tv-price-summary"><strong>([^<]+)<\/strong><span>([^<]+)<\/span>/);
  if (summary?.[1] !== 'From ₹'+rate.price.toLocaleString('en-IN')) throw Error('Price mismatch: '+record.path);
  const spec = {'@type':'UnitPriceSpecification',minPrice:rate.price,priceCurrency:catalogue.currency,
    unitText:rate.unit,valueAddedTaxIncluded:catalogue.gstIncluded};
  if (rate.minimumGuests) spec.eligibleQuantity = {'@type':'QuantitativeValue',minValue:rate.minimumGuests,unitText:'guests'};
  return {'@type':'Offer',url:record.url+'#tour-price',seller:ref(agency['@id']),
    description:summary[1]+' '+summary[2]+'. Indicative starting price. Final quotation depends on dates and arrangements.',
    priceSpecification:spec};
}

for (const record of pages.values()) {
  const {url,path,html,entity,type,file} = record;
  const lang = html.match(/<html\b[^>]*\blang=["']([^"']+)/i)?.[1] || 'en';
  const page = record.page ?? {'@type':'WebPage',name:label(record)};
  Object.assign(page,{'@id':url+'#webpage',url,inLanguage:lang,isPartOf:ref(website['@id'])});
  const graph = [agency,website,page];
  const parent = path.startsWith("/international/") && path !== "/international/" ? "/international/" : path.startsWith("/compare/") ? "/tours/" : [...kinds].find(([,kind]) => entity?.['@type'] === kind)?.[0];
  if (path !== '/') {
    const trail = [{name:'Home',item:site+'/'}];
    if (parent) trail.push({name:label(pages.get(site+parent)),item:site+parent});
    trail.push({name:label(record),item:url});
    graph.push({'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:list(trail)});
    page.breadcrumb = ref(url+'#breadcrumb');
  }
  if (entity) {
    delete entity['@context'];
    const kind = entity['@type'];
    const fragment = {BlogPosting:'article', TouristTrip:'tour', Service:'service', TouristDestination:'destination'}[kind];
    Object.assign(entity,{'@id':url+'#'+fragment,url,mainEntityOfPage:ref(page['@id'])});
    page.mainEntity = ref(entity['@id']);
    const image = entity.image || html.match(/property=["']og:image["']\s+content=["']([^"']+)/i)?.[1]?.replaceAll('&amp;','&');
    if (image) {
      entity.image = new URL(image,url).href;
      page.primaryImageOfPage = {'@type':'ImageObject',url:entity.image};
    }
    if (kind === 'BlogPosting') {
      entity.author = {'@type':'Organization','@id':site+'/about-us/#operations-team',
        name:'Tour Varanasi Operations Team',url:site+'/about-us/#operations-team',parentOrganization:ref(agency['@id'])};
      entity.publisher = ref(agency['@id']);
      entity.inLanguage = lang;
    } else if (kind === 'TouristTrip' || kind === 'Service') {
      entity.provider = ref(agency['@id']);
      const rate = rates.get(path);
      if (rate.price !== null) entity.offers = offer(record,rate);
      else delete entity.offers;
    }
    graph.push(entity);
  }
  if (path.startsWith('/compare/')) {
    const items = directory({...record, body:record.body.match(/<section class="rc-options">[\s\S]*?<\/section>/)[0]},'TouristTrip');
    page.mainEntity = ref(items['@id']);
    graph.push(items);
  } else if (kinds.has(path)) {
    const items = directory(record,kinds.get(path));
    page.mainEntity = ref(items['@id']);
    graph.push(items);
  } else if (path === '/') {
    const featured = type('ItemList');
    const links = featured.itemListElement.map(entry => entry.item || entry.url)
      .filter(link => pages.has(link) && record.body.includes(new URL(link).pathname));
    if (links.length) {
      graph.push({'@type':'ItemList','@id':url+'#featured',name:featured.name,numberOfItems:links.length,
        itemListElement:list(links.map(item => ({item,name:label(pages.get(item))})))});
      page.mentions = ref(url+'#featured');
    }
  }
  for (const node of graph) delete node['@context'];
  const json = JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
  const result = html.replace(blocks,'').replace(/<\/head>/i,() => '<script type="application/ld+json">'+json+'</script></head>');
  if (html !== result) writeFileSync(file,result);
}
console.log('Structured data generated for '+pages.size+' canonical pages.');
