// Run after enquiry-conversion and the itinerary forms, before asset versioning.
// Photographs are from the operator's archive, independent of the review authors.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { quote } from './verified-reviews.mjs';

const stories = [
  {
    tour: 'varanasi-tour-in-one-day', review: 1, topic: 'Sunrise on the Ganga',
    image: 'varanasi-guides/group-boat-diyas-ganga.webp', width: 1536, height: 1152,
    alt: 'Guests in life jackets holding small lamps on the deck of a riverboat',
    caption: 'Diyas on the Ganga · December 2026'
  },
  {
    tour: 'varanasi-tour-in-two-days', existing: true, topic: 'Planning with a guide',
    image: 'varanasi-guides/travellers-kashi-vishwanath-dham.webp', width: 1536, height: 1152,
    alt: 'A group wearing prayer scarves in the courtyard at Kashi Vishwanath Dham',
    caption: 'Kashi Vishwanath Dham · November 2026'
  },
  {
    tour: 'varanasi-tour-in-three-days', review: 4, topic: 'A flexible itinerary',
    image: 'varanasi-guides/tilak-on-ganga-boat.webp', width: 1536, height: 1152,
    alt: 'A visitor receiving a tilak aboard a boat moored beside the ghats',
    caption: 'Morning on the Ganga · November 2026'
  },
  {
    tour: '4-days-varanasi-tour', review: 0, topic: 'Choosing where to stop',
    image: 'guest_blue_lassi.webp', width: 1086, height: 1448,
    alt: 'Two travellers outside the blue shopfront of a lassi seller in Varanasi',
    caption: 'A lassi stop in the old city'
  },
  {
    tour: '5-days-varanasi-ayodhya-tour-1', review: 2, topic: 'Varanasi and Ayodhya',
    image: 'user/ayodhya-family-temple-courtyard.webp', width: 1052, height: 780,
    alt: 'Four visitors standing together in a temple courtyard in Ayodhya',
    caption: 'A family visit to Ayodhya'
  },
  {
    tour: '6-days-varanasi-prayagraj-ayodhya-tour-2', existing: true, topic: 'The five-day Ayodhya and Varanasi trip',
    image: 'user/ayodhya-temple-visit-guests.webp', width: 1600, height: 720,
    alt: 'Two visitors outside a temple with painted columns in Ayodhya',
    caption: 'A temple visit in Ayodhya'
  },
  {
    tour: 'varanasi-boat-ride', review: 3, topic: 'A guided boat ride',
    image: 'guest_group_boat.webp', width: 687, height: 516,
    alt: 'A group in orange life jackets seated under the canopy of a boat on the Ganga',
    caption: 'A covered boat on the Ganga'
  },
  {
    tour: 'varanasi-walking-tour', review: 7, topic: 'Discovering the city',
    image: 'varanasi-guides/prayag-ghat-varanasi-walk.webp', width: 1536, height: 1152,
    alt: 'Visitors listening to a guide beside the Prayag Ghat sign in Varanasi',
    caption: 'A stop at Prayag Ghat · December 2026'
  },
  {
    tour: 'evening-prayer-ceremony', review: 6, topic: 'Evening Aarti',
    image: 'user/guest-aarti-balcony-may-2026.webp', width: 1536, height: 1025,
    alt: 'Priests raising lamps above the crowds on the steps of Dashashwamedh Ghat',
    caption: 'Ganga Aarti from a balcony · May 2026'
  },
  {
    tour: 'solo-tour-for-women-1', review: 5, topic: 'A familiar guide and driver',
    image: 'user/guest-w12.jpeg', width: 1280, height: 960,
    alt: 'A traveller on a shaded path beside a small shrine',
    caption: 'A quiet stop on a temple visit'
  }
];

const mark = content => '<!-- TV_GUEST_START -->' + content + '<!-- TV_GUEST_END -->';
const css = '<link rel="stylesheet" href="/assets/css/guest-stories.css">';
for (const { tour, review, existing, topic, image, width, height, alt, caption } of stories) {
  const file = `tours/${tour}/index.html`;
  const photo = `/assets/images/${image}`;
  if (!existsSync('.' + photo)) throw new Error('Missing guest photograph ' + photo);
  let html = readFileSync(file, 'utf8')
    .replace(/<!-- TV_GUEST_START -->[\s\S]*?<!-- TV_GUEST_END -->/g, '')
    .replace(/<link rel="stylesheet" href="\/assets\/css\/guest-stories\.css[^"]*">\s*/g, '');
  const figure = `<figure class="tv-guest-photo">
    <img loading="lazy" decoding="async" width="${width}" height="${height}" src="${photo}" alt="${alt}">
    <figcaption>${caption}</figcaption>
  </figure>`;
  const label = `<span class="tv-guest-topic">Guest review · ${topic}</span>`;
  if (existing) {
    // Retain the sourced review and the enquiry actions already above it.
    html = html.replace(/(<div class="tv-quote-review"[^>]*>)(?=<blockquote>)/, (tag) => tag + mark(figure + label));
  } else {
    // Final grid child, outside the form. On narrow screens it follows the submit button.
    const panel = `<aside class="tv-guest-story" aria-label="Tour Varanasi photograph and guest review">
      ${figure}
      <div class="tv-guest-copy">${label}${quote(review)}</div>
    </aside>`;
    html = html.replace(/(<section class="quote-wrap[^"]*"[^>]*>[\s\S]*?<\/form>)(?=\s*<\/div>\s*<\/section>)/, (tag) => tag + mark(panel));
  }
  if (html.split('class="tv-guest-photo"').length !== 2 || html.split('class="verified-review-link"').length !== 2)
    throw new Error('Expected one photograph and one individually linked guest review on ' + file);
  writeFileSync(file, html.replace('</head>', css + '\n</head>'));
}
console.log('Guest photographs and sourced Tripadvisor excerpts checked on ' + stories.length + ' tours.');
