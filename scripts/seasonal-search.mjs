// Apply after the article, enquiry and structured-data passes, before cache busting.
// Distances and winter normals come from the district and IMD tables linked in each guide.
import { readFile, writeFile } from 'node:fs/promises';

const updated = '2026-12-17';
const guides = {
  'sarnath-from-varanasi': {
    title: 'Banaras to Sarnath Distance – 10 km, 30–60 Min by Car',
    description: 'Sarnath is about 10 km from Varanasi. Use the return time calculator to compare pickups at Assi Ghat, Cantonment and the old city for a half-day trip.',
    lead: 'Allow 30–60 minutes each way by car from Varanasi (Banaras) and 2½ hours at Sarnath. Choose your pickup area and start time below to estimate when you’ll be back. Add time to walk from the ghats to your car.',
    image: 'https://www.tourvaranasi.com/assets/images/user/sarnath-dhamek.jpg'
  },
  'varanasi-in-december': {
    title: 'Varanasi in December – Weather, Fog & a 3-Day Itinerary',
    description: 'December in Varanasi averages 10°C at night and 25°C by day. Plan three days around Ganga Aarti, Sarnath and a morning boat ride if the fog lifts.',
    lead: 'Pack a warm layer for the ghats at dawn and after sunset. Keep a second morning free for the river if fog delays boats, and use the warmer afternoons for the old city or Sarnath.'
  },
  'varanasi-in-january': {
    title: 'Varanasi in January 2027: Weather, Fog & What to Wear',
    description: 'January in Varanasi averages 9°C at night and 23°C by day. See what to pack for the ghats and how to adjust a three-day itinerary if fog delays your boat.',
    lead: 'Take a warm jacket for sunrise and evening Ganga Aarti. If fog delays the boats, start with a walk through the lanes. This three-day plan also leaves time for Kashi Vishwanath and Sarnath.'
  }
};

const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

function refine(html, guide, slug) {
  const { title, description, lead, image } = guide;
  const fields = new Map([
    ['description', description], ['og:title', title], ['og:description', description],
    ['twitter:title', title], ['twitter:description', description], ['article:modified_time', updated]
  ]);
  html = html.replace(/<meta\b[^>]+>/gi, tag => {
    const key = tag.match(/\b(?:name|property)="([^"]+)"/i)?.[1];
    if (!fields.has(key) || !/\bcontent="[^"]*"/i.test(tag)) return tag;
    const value = fields.get(key);
    fields.delete(key);
    return tag.replace(/\bcontent="[^"]*"/i, 'content="' + escape(value) + '"');
  });
  if (fields.size) throw new Error(slug + ' missing metadata: ' + [...fields].join(', '));

  const heading = escape(title);
  const intro = /<h1>[^<]*<\/h1>\s*<p>[^<]*<\/p>/;
  if (!intro.test(html)) throw new Error(slug + ' missing article introduction');
  html = html
    .replace(/<title>[^<]*<\/title>/, '<title>' + heading + '</title>')
    .replace(intro, '<h1>' + heading + '</h1><p>' + escape(lead) + '</p>')
    .replace(/(<div class="breadcrumbs">.*?<\/a> \/ <a href="\/blogs\/">Travel Guide<\/a> \/ )[^<]*/, '$1' + heading)
    .replace(/Updated <time datetime="[\d-]+">[^<]+<\/time>/, 'Updated <time datetime="' + updated + '">17 December 2026</time>');

  if (image) {
    html = html.replace('aria-label="International travellers on a guided cultural visit during a private Varanasi journey"',
      'aria-label="Dhamek Stupa and the archaeological precinct at Sarnath"');
  }
  // The Sarnath page uses an @graph. Winter guides have one script per object.
  return html.replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)<\/script>/gi, (_, tag, raw) => {
    const data = JSON.parse(raw);
    for (const node of data['@graph'] ?? [data]) {
      if (node['@type'] === 'BlogPosting') {
        Object.assign(node, { headline: title, description, dateModified: updated });
        if (image) node.image = image;
      } else if (node['@type'] === 'WebPage') {
        Object.assign(node, { name: title, description, dateModified: updated });
        if (image && node.primaryImageOfPage) node.primaryImageOfPage.url = image;
      } else if (node['@type'] === 'BreadcrumbList') {
        // Match the visible Home / Travel Guide / article path.
        node.itemListElement = node.itemListElement.filter(item => item.item !== 'https://www.tourvaranasi.com/blogs/post/');
        node.itemListElement.forEach((item, i) => { item.position = i + 1; });
        node.itemListElement.at(-1).name = title;
      }
    }
    return tag + JSON.stringify(data).replaceAll('<', '\\u003c') + '</script>';
  });
}

for (const [slug, guide] of Object.entries(guides)) {
  const file = 'blogs/post/' + slug + '/index.html';
  const html = await readFile(file, 'utf8');
  const result = refine(html, guide, slug);
  if (result !== html) await writeFile(file, result);
}
