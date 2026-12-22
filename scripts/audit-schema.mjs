// Validate the final generated files, including any changes after the graph pass.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { blocks, readPages, site, kinds, rates, pageTypes } from './schema-pages.mjs';

const pages = readPages();
const agency = site+'/#organization';
const routeKinds = [
  [/^\/(blogs\/post|travel-guide)\/.+/, 'BlogPosting'],
  [/^\/tours\/.+/, 'TouristTrip'], [/^\/experiences\/.+/, 'Service'],
  [/^\/destinations\/.+/, 'TouristDestination']
];
let offers = 0, custom = 0, undated = 0, routes = 0;
for (const {url,path,html,body,nodes,page,entity,type} of pages.values()) {
  const check = (ok,issue) => assert(ok,path+' — '+issue);
  const scripts = [...html.matchAll(blocks)];
  check(scripts.length === 1 && JSON.parse(scripts[0][1])['@context'] === 'https://schema.org','expected one Schema.org graph');
  const canonical = html.match(/<link\b(?=[^>]*rel=["']canonical["'])[^>]*href=["']([^"']+)/i)?.[1];
  check(canonical === url && page?.url === url && page.name && page.inLanguage,'canonical URL, page name or language');
  check(nodes.filter(n=>pageTypes.includes(n['@type'])).length === 1,'conflicting page types');
  const ids = new Set(nodes.map(n=>n['@id']));
  check(ids.size === nodes.length && !ids.has(undefined),'missing or duplicate identifiers');
  check(type('TravelAgency')?.['@id'] === agency && type('TravelAgency').email === 'tours@tourvaranasi.com','agency identity');
  check(type('WebSite')?.publisher?.['@id'] === agency,'publisher');
  function inspect(value) {
    if (!value || typeof value !== 'object') return;
    if (value['@id'] && !value['@type']) check(ids.has(value['@id']),'unresolved reference '+value['@id']);
    if (value.itemListElement) {
      check(value.itemListElement.length > 0,'empty list');
      value.itemListElement.forEach((el,i) => {
        check(el.position === i+1 && el['@type'] === 'ListItem','invalid list position');
        if (typeof el.item === 'string') check(el.name && pages.has(el.item),'missing list target '+el.item);
        else check(el.item?.['@type'] === 'Place' && el.item.name,'invalid route stop');
      });
    }
    for (const child of Object.values(value)) inspect(child);
  }
  inspect(nodes);
  if (path !== '/') {
    const trail = type('BreadcrumbList')?.itemListElement;
    check(trail?.length >= 2 && trail[0].item === site+'/' && trail.at(-1).item === url,'breadcrumb endpoints');
  }
  const items = type('ItemList');
  if (items) check(items.numberOfItems === items.itemListElement.length,'incorrect list count');
  if (kinds.has(path)) {
    const expected = [...pages.values()].filter(r=>r.entity?.['@type'] === kinds.get(path)).map(r=>r.url);
    const links = new Set(items?.itemListElement.map(el=>el.item));
    check(links.size === items?.numberOfItems && links.size === expected.length && expected.every(link=>links.has(link)),'incomplete directory');
  }
  const kind = routeKinds.find(([pattern])=>pattern.test(path))?.[1];
  if (!kind) continue;
  check(entity?.['@type'] === kind && entity.url === url && entity['@id'] === page.mainEntity?.['@id'] &&
    entity.mainEntityOfPage?.['@id'] === page['@id'],'main entity mismatch');
  check(entity.image?.startsWith('https://') && (entity.name || entity.headline),'missing image or name');
  const image = new URL(entity.image);
  if (image.origin === site) check(existsSync(decodeURIComponent(image.pathname.slice(1))),'missing image '+image.pathname);
  if (kind === 'BlogPosting') {
    check(entity.author?.name && entity.publisher?.['@id'] === agency && entity.headline,'article attribution');
    const {datePublished, dateModified} = entity;
    if (!datePublished && !dateModified) undated++;
    for (const date of [datePublished,dateModified].filter(Boolean)) {
      check(/^\d{4}-\d{2}-\d{2}/.test(date) && Number.isFinite(Date.parse(date)),'invalid article date');
    }
    check(!datePublished || !dateModified || Date.parse(datePublished)<=Date.parse(dateModified),'dates out of order');
    const published = body.match(/Published\s*<time datetime="([^"]+)"/i)?.[1];
    if (published) check(published === datePublished,'publication date differs from visible date');
  }
  if (kind === 'TouristDestination') check(!entity.includedInDataCatalog,'destination described as dataset');
  if (kind === 'TouristTrip' || kind === 'Service') {
    check(entity.provider?.['@id'] === agency && rates.has(path),'provider or price record missing');
    if (entity.itinerary) {
      check(entity.itinerary['@type'] === 'ItemList' && entity.itinerary.itemListElement?.length,'invalid route');
      routes++;
    }
    const rate = rates.get(path);
    if (rate.price === null) {
      check(!entity.offers && body.includes('Request a quote'),'unexpected price on tailored enquiry');
      custom++;
    } else {
      const spec = entity.offers?.priceSpecification;
      check(spec?.minPrice === rate.price && spec.priceCurrency === 'INR' && spec.unitText === rate.unit &&
        spec.valueAddedTaxIncluded && (spec.eligibleQuantity?.minValue ?? null) === (rate.minimumGuests ?? null) &&
        body.includes('From ₹'+rate.price.toLocaleString('en-IN')+'</strong><span>'+rate.unit),'starting price or unit mismatch');
      offers++;
    }
  }
}
assert.equal(offers+custom,rates.size,'Missing priced page');
console.log('Schema audit passed:',{pages:pages.size,offers,custom,routes,articlesWithoutSourceDates:undated});

// Check the rendered choices and cross-links after all content passes.
let guides = 0, destinations = 0, comparisons = 0, itineraries = 0;
for (const {path,body,entity,type} of pages.values()) {
  if (entity?.['@type'] === 'BlogPosting') {
    const links = body.match(/<nav class="rc-path"[\s\S]*?<\/nav>/)?.[0] || '';
    assert(links.includes('href="/compare/') && links.includes('href="/destinations/'),path+' missing planning links');
    guides++;
  }
  if (entity?.['@type'] === 'TouristDestination') {
    const panel = body.match(/<section class="rc-plan"[\s\S]*?<\/section>/)?.[0] || '';
    assert(panel.includes('href="/compare/') && /href="\/(blogs\/post|travel-guide)\//.test(panel),path+' missing guide links');
    destinations++;
  }
  if (!path.startsWith('/compare/')) continue;
  comparisons++;
  assert(pages.get(site+'/tours/').body.includes('href="'+path+'"'),path+' missing from directory');
  const rows = [...body.matchAll(/<article class="rc-row">([\s\S]*?)<\/article>/g)];
  const items = type('ItemList').itemListElement;
  assert(rows.length >= 2 && rows.length===items.length,path+' incomplete comparison');
  for (const [i,[,row]] of rows.entries()) {
    const url = items[i].item;
    const target = pages.get(url);
    const price = rates.get(target.path).price;
    assert(row.includes('href="'+target.path+'"') && target.body.includes('href="'+path+'"'),path+' missing itinerary or backlink');
    if (price===null) assert(!row.includes('₹') && row.includes('Tailored quote'),url);
    else for (const n of [1,2]) assert(row.includes('From ₹'+(n*price).toLocaleString('en-IN')+(n===1?' per person':' for two')),url);
    itineraries++;
  }
}
console.log('Route audit passed:',{guides,destinations,comparisons,itineraries});
