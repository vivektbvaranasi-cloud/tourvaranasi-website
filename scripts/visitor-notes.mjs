// Run after page generation and before cache busting. No network calls or runtime content injection.
import { mobileHero, mobileHome } from './mobile-hero.mjs';
import fs from 'node:fs';
import { decisions, seasonalPrompts } from './visitor-decisions.mjs';

const inbox = 'tours@tourvaranasi.com';
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const routes = new Set([...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>https:\/\/www\.tourvaranasi\.com(\/[^<]*)<\/loc>/g)].map(m => m[1]));
const marker = '<!-- tv-planning-note -->';
const team = '<a href="/about-us/#operations-team">Meet the team</a>';
const counts = {pages:0, answers:0, months:0};
for (const [route, row] of Object.entries(decisions)) {
  if (!routes.has(row[2])) throw new Error('Missing planning link on ' + route + ' to ' + row[2]);
}
for (const route of routes) {
  const file = route.slice(1) + 'index.html';
  if (!fs.existsSync(file)) continue;
  const before = fs.readFileSync(file, 'utf8');
  let html = before.replace(/<!-- tv-planning-note -->[\s\S]*?<!-- end tv-planning-note -->/g, '');
  const title = (html.match(/<h1\b[^>]*>([\s\S]+?)<\/h1>/i)?.[1] || '').replace(/<[^>]*>/g,' ').replaceAll('&amp;','&').replaceAll('&nbsp;',' ').replace(/&#?\w+;/g,' ').replace(/\s+/g,' ').trim();
  const subject = route === '/' ? 'Private trip enquiry' : title || 'Trip enquiry';
  const mail = 'mailto:' + inbox + '?subject=' + encodeURIComponent('Tour enquiry | ' + subject.slice(0,110))
    + '&amp;body=' + encodeURIComponent('Hello Tour Varanasi team,\r\n\r\nPlease send availability and a quotation by email.\r\nTravel dates: \r\nNumber of guests: \r\nArrival and departure: \r\nHotel or area, if known: \r\nRequests: \r\n\r\nPage: https://www.tourvaranasi.com' + route);
  const link = (label, cls='') => '<a class="'+cls+'" href="'+mail+'">'+label+'</a>';
  if (route === '/about-us/' && !html.includes('id="operations-team"')) {
    html = html.replace('<h2>The people behind your journey.', '<h2 id="operations-team" style="scroll-margin-top:110px">The people behind your journey.');
  }
  // Keep the enquiry form and telephone options, with email first even without JavaScript.
  html = html.replace(/<a\b[^>]*class="whatsapp"[^>]*>[^<]*<\/a>/gi,'')
    .replace(/(<a [^>]*href="https:\/\/wa\.me\/917457905011[^"]*"[^>]*>[^<]*<\/a>)(\s*)(<a href="mailto:tours@tourvaranasi.com">tours@tourvaranasi.com<\/a>)/g,'$3$2$1')
    .replace(/<a class="tv-quote-button tv-quote-secondary" href="https:\/\/wa\.me\/[^"]+"[^>]*>Ask on WhatsApp<\/a>/g,link('Email for a quote','tv-quote-button tv-quote-secondary'))
    .replace(/<a class="btn" href="https:\/\/wa\.me\/[^"]+"[^>]*>WhatsApp Us<\/a>/g,link('Email our team','btn'))
    .replaceAll('Email or WhatsApp number</label>','Email preferred, or WhatsApp number</label>')
    .replaceAll('Just one way to reach you is enough.', 'Email helps us keep your itinerary and quotation together.')
    .replace('We’ll reply by email or WhatsApp, whichever you share.', 'Please leave your email so we can send your itinerary and quotation together.')
    .replace(/(<div class="lang-actions">)<a class="lang-btn" (href="https:\/\/wa.me\/[^>]+>[^<]*<\/a>)\s*<a class="lang-mail" (href="mailto:tours@tourvaranasi.com"[^>]*>[^<]*<\/a>)/g,'$1<a class="lang-btn" $3<a class="lang-mail" $2');
  if (route === '/') html = html.replace('<a class="button button-accent" href="/plan-my-journey/">Plan my private trip</a>',link('Email for a private trip','button button-accent'));
  // Keep the guide's tailored questions and transfer them to the email draft.
  // Only change primary sales links, never a phone number or a translated WhatsApp fallback.
  html = html.replace(/<a\b([^>]*?)href="https:\/\/wa\.me\/917457905011\?text=([^"]+)"([^>]*)>([^<>]+)<\/a>/gi,
    (all, left, draft, right, label) => {
      const attrs = left + right;
      if (!/\bon WhatsApp\s*$/i.test(label) || /lang-mail|tvf-|phone/i.test(attrs)) return all;
      const clean = attrs.replace(/\s*(target|rel|aria-label)="[^"]*"/g,'').trim();
      const body = draft.split('&amp;')[0].replace(/%0A/ig,'%0D%0A').replace(/%0D%0D/ig,'%0D');
      return '<a '+(clean ? clean+' ' : '')+'href="'+mail.split('&amp;body=')[0]+'&amp;body='+body+'">'+label.replace(/on WhatsApp\s*$/i,'by email')+'</a>';
    });
  html = html.replaceAll('href="mailto:tours@tourvaranasi.com"', () => 'href="'+mail+'"');
  const planning = decisions[route], month = seasonalPrompts[route];
  if (planning || month) {
    const [question, answer, target, label] = planning || ['Planning your visit?', month];
    const extra = planning ? ' <a href="'+target+'">'+escape(label)+'</a>.' : '';
    const contact = '<p class="tv-note-contact">'+link('Email '+inbox)+'<span>'+team+'</span></p>';
    const note = marker+'<section class="tv-visit-note" aria-labelledby="tv-visit-question"><h2 id="tv-visit-question">'+escape(question)+'</h2><p>'+escape(answer)+extra+'</p>'+contact+'</section><!-- end tv-planning-note -->';
    const anchors = month ? ['<!-- TV_UNIFIED_FOOTER_START -->','<footer'] :
      ['<section class="section faq-section"', '<section class="new-tour-form"', '<section class="mini-enquiry"', '<section class="final-cta"', '<section class="cta"', '<section class="tv-planning"', '<section class="quote-wrap"', '</main>', '<!-- TV_UNIFIED_FOOTER_START -->','<footer'];
    const point = anchors.map(a=>html.indexOf(a)).filter(i=>i>=0);
    if (!point.length) throw new Error('No placement found on '+route);
    let pos = Math.min(...point);
    if (month) {
      const prose = html.indexOf('<section class="section narrow prose">');
      const end = html.indexOf('</section>',prose);
      if (prose>=0 && end>prose && end<pos) pos=end;
    }
    html=html.slice(0,pos)+note+html.slice(pos);
    if (!html.includes('/assets/css/visitor-notes.css')) html=html.replace('</head>','<link rel="stylesheet" href="/assets/css/visitor-notes.css"/></head>');
    counts[month?'months':'answers']++;
  }
  if (route === "/") html = mobileHome(html);
  html = mobileHero(html).replaceAll('name="contact" required', 'name="contact" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" required');
  if (html!==before) fs.writeFileSync(file,html);
  counts.pages++;
}
console.log('Email and trip planning updates',counts);
