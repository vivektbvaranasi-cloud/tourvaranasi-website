// Apply after the article, enquiry and structured-data passes, before cache busting.
// Distances and winter normals come from the district and IMD tables linked in each guide.
import { readFile, writeFile } from 'node:fs/promises';

const revised = '2026-12-22';
const guides = {
  'sarnath-from-varanasi': {
    title: 'Varanasi to Sarnath Distance by Road: 10 km & Travel Time',
    description: 'Allow 30–60 minutes each way from Varanasi to Sarnath. Check return times from Assi Ghat, the old city or Cantonment and plan around Friday’s museum closure.',
    lead: 'Sarnath is about 10 km from central Varanasi (Banaras). With a 9 am pickup at Assi Ghat, allow 40–60 minutes each way and 2½ hours at Sarnath. Expect to return around 12:50–1:30 pm. Leave time to walk up to the car before pickup.',
    image: 'https://www.tourvaranasi.com/assets/images/user/sarnath-dhamek.jpg'
  },
  'varanasi-in-december': {
    updated: '2026-12-17',
    title: 'Varanasi in December – Weather, Fog & a 3-Day Itinerary',
    description: 'December in Varanasi averages 10°C at night and 25°C by day. Plan three days around Ganga Aarti, Sarnath and a morning boat ride if the fog lifts.',
    lead: 'Pack a warm layer for the ghats at dawn and after sunset. Keep a second morning free for the river if fog delays boats, and use the warmer afternoons for the old city or Sarnath.'
  },
  'how-many-days-in-varanasi': {
    title: 'How Many Days in Varanasi? 2 vs 3 Days for a First Visit',
    description: 'Two full days in Varanasi cover the ghats, Kashi Vishwanath, Ganga Aarti and Sarnath. Compare 1–4 days and see when an extra night helps.',
    lead: 'Plan two full days for a first visit, or three for a slower pace. If you arrive on Friday evening and leave on Sunday morning, two hotel nights give you just one full sightseeing day.',
    hindi: '<aside lang="hi" class="quick-answer"><strong>बनारस में घूमने के लिए कितने दिन चाहिए?</strong><p>पहली बार बनारस आ रहे हैं तो दो पूरे दिन रखें। पहले दिन काशी विश्वनाथ मंदिर, घाट और शाम की गंगा आरती के लिए समय निकालें। दूसरे दिन सुबह नाव की सवारी और फिर सारनाथ जा सकते हैं। बुज़ुर्गों के साथ आराम से घूमने के लिए तीन दिन बेहतर हैं।</p></aside>'
  },
  'varanasi-to-ayodhya-by-road': {
    title: 'Varanasi to Ayodhya Distance by Road: 200–220 km by Car',
    description: 'Allow 4–5½ hours by car from Varanasi to Ayodhya, plus stops and temple access. Compare a day trip with an overnight stay in a four-day itinerary.',
    lead: 'The road journey from Varanasi to Ayodhya is roughly 200–220 km. A 7 am departure puts you in Ayodhya around 11 am–12:30 pm in normal traffic, before breaks. Allow extra time from the vehicle drop-off to Ram Mandir.'
  },
  'varanasi-in-january': {
    title: 'Varanasi in January 2027: Temperature, Fog & What to Wear',
    description: 'January in Varanasi averages 9°C at night and 23°C by day. See what to pack for the ghats and how to adjust a three-day itinerary if fog delays your boat.',
    lead: 'For a January 2027 trip to Varanasi, plan for average lows around 9°C and highs around 23°C. These are historical averages. Check the forecast before leaving for the ghats and keep a second morning free in case fog delays your boat.'
  }
};

const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

function refine(html, guide, slug) {
  const { title, description, lead, image, updated = revised } = guide;
  const dateLabel = Number(updated.slice(-2)) + ' December 2026';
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
    .replace(/Updated <time datetime="[\d-]+">[^<]+<\/time>/, 'Updated <time datetime="' + updated + '">' + dateLabel + '</time>');

  if (guide.hindi && !html.includes(guide.hindi)) {
    const answer = /<div class="quick-answer">[\s\S]*?<\/div>/;
    if (!answer.test(html)) throw Error(slug + ' missing quick answer');
    html = html.replace(answer, match => match + guide.hindi);
  }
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

const sitemap = await readFile('sitemap.xml', 'utf8');
const refreshed = sitemap.replace(/<url>[\s\S]*?<\/url>/g, entry => {
  const slug = entry.match(/\/blogs\/post\/([^/]+)\/<\/loc>/)?.[1];
  if (!Object.hasOwn(guides,slug) || guides[slug].updated) return entry;
  return entry.replace(/<lastmod>.*?<\/lastmod>/, '<lastmod>' + revised + '</lastmod>');
});
if (refreshed !== sitemap) await writeFile('sitemap.xml', refreshed);
