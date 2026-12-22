import { readFileSync } from 'node:fs';

export const site = 'https://www.tourvaranasi.com';
export const blocks = /<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
export const pageTypes = ['WebPage','AboutPage','ContactPage','CollectionPage','ImageGallery'];
export const kinds = new Map([
  ['/blogs/', 'BlogPosting'], ['/tours/', 'TouristTrip'],
  ['/experiences/', 'Service'], ['/journeys-beyond-varanasi/', 'TouristDestination']
]);
export const catalogue = JSON.parse(readFileSync('scripts/tour-pricing.json', 'utf8'));
export const rates = new Map(catalogue.items.map(item => [item.url, item]));

export function readPages() {
  const pages = new Map();
  for (const [,url] of readFileSync('sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const path = new URL(url).pathname;
    if (site + path !== url || !path.endsWith('/') || pages.has(url)) throw Error('Invalid sitemap URL: '+url);
    const file = path.slice(1)+'index.html';
    const html = readFileSync(file, 'utf8');
    const nodes = [];
    for (const [,raw] of html.matchAll(blocks)) {
      try {
        const data = JSON.parse(raw);
        nodes.push(...(data['@graph'] ?? [data]));
      } catch (err) { throw Error(file+': invalid JSON-LD: '+err.message); }
    }
    const type = name => nodes.find(n => n['@type'] === name);
    const entity = nodes.find(n => [...kinds.values()].includes(n['@type']));
    const page = nodes.find(n => pageTypes.includes(n['@type']));
    const body = html.split(/<body\b/i).at(-1).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
    pages.set(url,{url,path,file,html,body,nodes,type,page,entity});
  }
  if (!pages.has(site+'/')) throw Error('Missing homepage');
  return pages;
}
