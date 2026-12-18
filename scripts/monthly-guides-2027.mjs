import { readFileSync } from 'node:fs';

// Article headings stay year-free. Refresh the dated tables and daylight artwork together.
const previews = JSON.parse(readFileSync(new URL('./story-photos.json', import.meta.url), 'utf8'));
const records = [
  ["Ayodhya in January", "Planning Ayodhya in January 2027? Allow for winter fog, compare one and two nights and plan Ram Mandir darshan and Saryu Aarti around your train times.", "/tours/ayodhya-tour-in-two-days/"],
  ["Lucknow in January", "Visit Lucknow in January 2027 for a winter breakfast in Chowk and a guided heritage walk. See how to adjust a two-day trip if fog delays your arrival.", "/tours/lucknow-tour-in-two-days/"],
  ["Ayodhya in February", "Plan a February weekend from Lucknow to Ayodhya. See how to fit Ram Mandir, Hanuman Garhi and Kanak Bhawan around a family’s return journey.", "/tours/ayodhya-tour-in-two-days/"],
  ["Lucknow in February", "Spend a February weekend in Lucknow exploring the Residency, Chowk and chikankari. Decide what fits into two days and where to leave time for lunch.", "/tours/lucknow-tour-in-two-days/"],
  ["Varanasi in February", "Visit Varanasi in February 2027. Compare a two-night weekend with a shorter visit and plan a sunrise boat ride, Kashi Vishwanath, Ganga Aarti and Sarnath.", "/tours/varanasi-tour-in-three-days/"],
  ["Ayodhya in March", "Plan a March visit to Ayodhya around Holi. Decide when to arrive, where to stay and how to allow for route changes before visiting Ram Mandir.", "/tours/ayodhya-tour-in-three-days/"],
  ["Lucknow in March", "In Lucknow around Holi in March 2027? Plan the best day for food, shopping and onward travel, with alternatives if favourite shops close for the festival.", "/tours/lucknow-tour-in-two-days/"],
  ["Varanasi in March", "Plan Varanasi in March 2027 around Maha Shivaratri, Rangbhari Ekadashi and Holi. Pick dates for darshan, a family celebration or a quieter visit.", "/tours/varanasi-tour-in-three-days/"],
  ["Ayodhya in April", "Compare Ram Navami with quieter April dates in Ayodhya. Plan a family visit around temple access, the last stretch on foot and a realistic overnight stay.", "/tours/ayodhya-tour-in-three-days/"],
  ["Lucknow in April", "Planning Lucknow in April 2027? Pair a morning at the Imambaras with a proper lunch break and an evening food walk that suits your party.", "/tours/lucknow-tour-in-one-day/"],
  ["Varanasi in April", "Visit Varanasi in April 2027 for Subah-e-Banaras, Kashi Vishwanath and the temples near Assi. Check music festival dates and plan around the heat.", "/tours/varanasi-tour-in-three-days/"],
  ["Ayodhya in May", "Choose a hotel and plan shorter temple outings for a May visit to Ayodhya with parents. Compare vehicle access, walking distances and rest between visits.", "/tours/ayodhya-tour-in-two-days/"],
  ["Lucknow in May", "See Lucknow with your family in May. Plan short sightseeing stops, decide which steps to skip and keep time for a midday hotel break and local crafts.", "/tours/lucknow-tour-in-two-days/"],
  ["Varanasi in May", "Plan a May 2027 Varanasi trip with children and older parents. Split darshan and boating across cool mornings and ask about a Banarasi weaving visit.", "/tours/varanasi-tour-in-three-days/"],
  ["Ayodhya in June", "Visiting Ayodhya in June 2027? Decide whether to add a third day for Guptar Ghat or Nandigram and keep a practical alternative for rain.", "/tours/ayodhya-tour-in-three-days/"],
  ["Lucknow in June", "Explore Lucknow in June with a seasonal food plan, Dussehri mangoes when ripe and a city alternative if rain changes a possible Malihabad outing.", "/tours/lucknow-tour-in-three-days/"],
  ["Varanasi in June", "Visit Varanasi in June 2027 with two plans for the river, Kashi Vishwanath, an old city breakfast and a Banarasi meal if rain changes your morning.", "/tours/varanasi-tour-in-two-days/"],
];

export const monthlyGuides = records.map(([title, description, itinerary], index) => {
  const slug = title.toLowerCase().replaceAll(' ', '-');
  const route = 'blogs/post/' + slug;
  const [cover] = previews[route];
  return {
    n: 101 + index, kind: 'custom', editorial: true,
    published: '2026-12-18', publicationOrder: records.length - index,
    title, seoTitle: title, description, itinerary,
    group: 'Seasonal travel guides', path: route + '/index.html', url: '/' + route + '/',
    hero: cover.src, heroAlt: cover.alt,
    content: readFileSync(new URL('./article-content/' + slug + '.html.inc', import.meta.url), 'utf8')
  };
});
