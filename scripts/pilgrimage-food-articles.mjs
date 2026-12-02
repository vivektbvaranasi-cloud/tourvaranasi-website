import { readFileSync } from 'node:fs';

const guides = [
  {
    "n": 83,
    "published": "2026-12-03",
    "slug": "kashi-vishwanath-mangla-aarti-booking",
    "title": "Kashi Vishwanath Mangla Aarti: Tickets, Timings and the Walk to the Gate",
    "description": "How to read the Temple Trust schedule, book the right service and plan a pre-dawn visit with family when official timings differ.",
    "hero": "/assets/images/user/kashi-vishwanath-temple-courtyard.webp",
    "heroAlt": "Courtyard of Shri Kashi Vishwanath Temple in Varanasi",
    "group": "Travel planning",
    "enquiry": "Tell us your hotel and ticket reporting time for help planning the early transfer."
  },
  {
    "n": 84,
    "published": "2026-12-03",
    "slug": "overnight-cruise-stay-varanasi",
    "title": "Can You Stay Overnight on a Cruise in Varanasi?",
    "description": "How to compare a Ganga Vilas cabin, a short sightseeing cruise and a ghat hotel, with questions about boarding, meals and one-night availability.",
    "hero": "/assets/images/user/sunrise-ganges.jpg",
    "heroAlt": "The Ganga at sunrise in Varanasi",
    "group": "Travel planning",
    "enquiry": "Tell us your dates and whether you want a cabin, a short boat trip or a river-facing hotel."
  },
  {
    "n": 85,
    "published": "2026-12-03",
    "slug": "varanasi-railway-stations-bsb-bsbs-ddu",
    "title": "Which Varanasi Railway Station Should You Book? BSB, BSBS, BCY and DDU",
    "description": "Choose the right arrival station, read your ticket and arrange a pickup that works for your hotel, luggage and onward plans.",
    "hero": "/assets/images/user/service-standards-varanasi-overview.jpg",
    "heroAlt": "Varanasi, the destination for the rail transfers in this guide",
    "group": "Travel planning",
    "enquiry": "Share your arrival station code, train number and hotel for a station pickup quotation."
  },
  {
    "n": 86,
    "published": "2026-12-03",
    "slug": "triveni-sangam-boat-ride-prayagraj",
    "title": "Triveni Sangam Boat Ride in Prayagraj: Boarding, Bathing and Family Visits",
    "description": "Choose between a private boat, shared seats and a cruise. Plan the approach to the river and compare costs for a family pilgrimage.",
    "hero": "/assets/images/user/prayagraj-sangam.jpg",
    "heroAlt": "The Triveni Sangam area in Prayagraj",
    "group": "Travel planning",
    "enquiry": "Share your travel date, party size and whether you wish to pray, bathe or see the confluence."
  },
  {
    n: 79,
    slug: "ayodhya-ram-mandir-darshan-guide",
    title: "Ayodhya Ram Mandir Darshan Guide for First-Time Visitors",
    description: "Plan Ram Lalla darshan in Ayodhya, from choosing a pass and reaching the entrance to arranging a wheelchair, a family meeting point and time for aarti.",
    hero: "/assets/images/user/ayodhya-ram-mandir.jpg",
    heroAlt: "Shri Ram Mandir in Ayodhya",
    group: "Ayodhya pilgrimage",
    enquiry: "Tell us your dates, the size of your family and whether anyone needs help with the approach to the temple.",
  },
  {
    n: 80,
    slug: "lucknow-food-walk-chowk-aminabad",
    title: "A Lucknow Food Walk Through Chowk and Aminabad",
    description: "What to order at Tunday Kababi, Raheem’s, Idris and Prakash Kulfi, plus a vegetarian breakfast alternative and a practical route between the two markets.",
    hero: "/assets/images/regional-luxury/lucknow-food.webp",
    heroAlt: "Kebabs served with onions and accompaniments in Lucknow",
    group: "Lucknow food",
    enquiry: "Tell us which dishes you want to try, any dietary requirements and whether you would like a breakfast walk or an evening in the markets.",
  },
  {
    n: 81,
    slug: "bodh-gaya-meet-a-monk-mahabodhi-temple",
    title: "Can You Meet a Monk at Mahabodhi Temple in Bodh Gaya?",
    description: "How to request a conversation with a Buddhist monk, choose a suitable place inside the Mahabodhi complex and plan around prayer, language and consent.",
    hero: "/assets/images/user/circuit-w09.jpeg",
    heroAlt: "Bodh Gaya on the Buddhist pilgrimage circuit",
    group: "Bodh Gaya pilgrimage",
    enquiry: "Share your dates, language and interests so our team can enquire about a suitable introduction.",
  },
  {
    n: 82,
    slug: "lumbini-one-day-itinerary-maya-devi-temple",
    title: "One Day in Lumbini from Maya Devi Temple to the Monastic Zone",
    description: "A one-day Lumbini itinerary for the Buddha’s birthplace in Nepal, with Maya Devi Temple, the Ashoka Pillar, the sacred pond and a choice of monasteries.",
    hero: "/assets/images/user/lumbini-1.jpg",
    heroAlt: "Lumbini on the Buddhist pilgrimage circuit in Nepal",
    group: "Lumbini itinerary",
    enquiry: "Tell us your arrival point, onward plans and which monasteries or pilgrimage sites you would like to see.",
  },
];

export const pilgrimageFoodArticles = guides.map(({ slug, enquiry, ...guide }) => {
  const url = `/blogs/post/${slug}/`;
  return {
    ...guide,
    url,
    path: `blogs/post/${slug}/index.html`,
    kind: 'custom',
    editorial: true,
    published: guide.published || '2026-11-26',
    seoTitle: guide.title,
    content: readFileSync(new URL(`./article-content/${slug}.html.inc`, import.meta.url), 'utf8'),
    ctaHtml: `<aside class="tv-editorial"><div class="enquiry"><p>${enquiry}</p><p><a href="/plan-my-journey/">Ask Tour Varanasi about your visit</a></p></div></aside>`,
  };
});
