// These are catalogue slugs, not a second price list. The build resolves each one.
export const choices = {
  varanasi: {
    title: 'Varanasi tours compared: 1, 2, 3 or 4 days',
    short: 'Varanasi in 1–4 days',
    lead: 'Count the mornings you can spend by the river. A late arrival and an early train can turn two hotel nights into just one usable day.',
    question: 'Can we fit Sarnath in before a flight?',
    answer: 'Work back from the airport reporting time, allowing for the drive and luggage collection. If that leaves only a short window, move Sarnath to a separate morning. Tell us which side of the old city your hotel is on so we can check car access.',
    options: [
      ['varanasi-tour-in-one-day','1 day · Dawn to Aarti','You are already in town before sunrise and can stay through the evening.','The river, Kashi Vishwanath and Aarti share one long day. A midday arrival misses the morning boat.'],
      ['varanasi-tour-in-two-days','2 days · One night','You can arrive before Aarti and leave late on the second day.','The first evening covers the lanes and ceremony. The boat, temple and Sarnath share the next day, so departure time matters.'],
      ['varanasi-tour-in-three-days','3 days · Separate mornings','You want a less hurried temple visit or are travelling with parents.','Keep the second day for the river and old city. Sarnath has its own departure-day window, with time to rearrange the boat if conditions allow.'],
      ['4-days-varanasi-tour','4 days · Time for craft','You want to see how Banarasi textiles are made and keep the last day light.','Pair Sarnath with a craft visit on day three. The fourth day gives you room for an earlier departure.']
    ]
  },
  ayodhya: {
    title: 'Ayodhya tours compared: 1, 2 or 3 days',
    short: 'Ayodhya in 1–3 days',
    lead: 'For a first visit, one night lets you see the Saryu riverfront on arrival and leave the next morning open for Ram Mandir.',
    question: 'What if someone in our group needs a wheelchair?',
    answer: 'Tell us how far each guest can walk, whether they can climb steps and where you are staying. We can check the approach to each shrine separately. A car drop, the temple entrance and the start of wheelchair assistance can be at different points.',
    options: [
      ['ayodhya-tour-in-one-day','1 day · Temple quarter','You can start early and have a flexible evening.','Visit Ram Mandir and nearby temples first. A fixed evening train may leave too little time for Saryu Aarti.'],
      ['ayodhya-tour-in-two-days','2 days · Evening and morning','Your train arrives after lunch or you prefer two shorter outings.','Start at Ram Ki Paidi and stay for Aarti. Reserve the next morning for darshan and check the return journey before adding more shrines.'],
      ['ayodhya-tour-in-three-days','3 days · Beyond the centre','Guptar Ghat and Nandigram are important to your family.','The extra morning takes you outside the central temple area. Choose a later departure if you want both stops.']
    ]
  },
  lucknow: {
    title: 'Lucknow private tours compared: 1, 2 or 3 days',
    short: 'Lucknow in 1–3 days',
    lead: 'A day works for the Imambaras and old Lucknow. Choose a second day for the Residency, or a third if you want time to meet artisans and explore local food.',
    question: 'Where should a food walk fit?',
    answer: 'Choose an afternoon or evening when you can give Chowk your attention. Leave a gap after lunch and tell the guide about dietary preferences before choosing stalls. Ask for a separate price if you want a dedicated tasting walk.',
    options: [
      ['lucknow-tour-in-one-day','1 day · Nawabi Lucknow','Your priority is the Bara Imambara, Rumi Darwaza and nearby heritage streets.','Keep the main stops close together. Allow time on foot around the monuments and avoid committing to a long shopping stop.'],
      ['lucknow-tour-in-two-days','2 days · Two eras','You want the story of the Residency as well as the old city.','The second day brings in the Residency and Hazratganj. It also gives you a way to split the longer walks.'],
      ['lucknow-tour-in-three-days','3 days · Craft and food','You would like to look closely at chikankari or spend a slower morning in the markets.','Reserve the last morning for local flavours and embroidery. Tell us if you want to see the work being done so we can check artisan availability.']
    ]
  },
  pilgrimage: {
    title: 'Varanasi and Ayodhya tours with or without Prayagraj',
    short: 'Varanasi, Prayagraj and Ayodhya',
    lead: 'Choose five days to focus on Kashi and Ayodhya. The six-day route gives the Sangam its own overnight stop. A return trip from Varanasi also works if you have a spare day.',
    question: 'Should we stop at the Sangam on transfer day?',
    answer: 'If you want a short visit, leave early and keep the first evening in Ayodhya flexible. For a family ritual, a change of clothes or a longer boat visit, stay in Prayagraj and continue the next morning. Ask the team to confirm the boarding point close to travel.',
    options: [
      ['varanasi-allahabad-tour','1 day · Prayagraj return','Your Varanasi hotel is booked throughout and you have a full day free.','Return to the same hotel after a guided Sangam outing. Both road journeys fall on one day. This option does not include Ayodhya.'],
      ['5-days-varanasi-ayodhya-tour-1','5 days · Two cities','Kashi Vishwanath and Ram Mandir are the priorities.','Travel directly from Varanasi to Ayodhya on day three. Save the next morning for the temple quarter.'],
      ['6-days-varanasi-prayagraj-ayodhya-tour-2','6 days · Three cities','You would like a Sangam boat visit without a second long drive that afternoon.','Spend night three in Prayagraj. Continue to Ayodhya the next day and plan darshan after another night’s rest.'],
      ['7-days-varanasi-prayagraj-chitrakoot-ayodhya-lucknow-tour','7 days · Add Chitrakoot','Your group wants to visit Chitrakoot and finish in Lucknow.','The extra day goes to a road excursion. Expect more time in the car and check the final departure city before booking flights.']
    ]
  },
  buddhist: {
    title: 'Bodh Gaya day trip or a longer Buddhist circuit?',
    short: 'Bodh Gaya and the Buddhist circuit',
    lead: 'The biggest choice is where to spend the night. Staying near Mahabodhi gives you time for a second visit. Continuing through Bihar changes where you should book your journey home.',
    question: 'Should we add Lumbini to a seven-day trip?',
    answer: 'Compare the last day closely. The India route gives you time in Kushinagar. Continuing into Nepal adds a border crossing and a different finish. Share your onward travel plans before confirming the cross-border route, especially if you want a quiet morning in the Sacred Garden.',
    options: [
      ['same-day-bodhgaya-tour-from-varanasi','1 day · Return to Varanasi','You can manage a long road day and want to see Mahabodhi.','Both drives take place on the same day. Prioritise the temple and leave the monastery list flexible.'],
      ['5-days-varanasi-bodhgaya-tour','5 days · Sarnath and Bodh Gaya','You want time for worship or reflection between sightseeing visits.','Stay in Bodh Gaya after the drive from Varanasi and spend the following day there. Plan departure from the Gaya area.'],
      ['6-days-varanasi-bodhgaya-rajgir-nalanda-patna-tour-1','6 days · Finish in Patna','You want Rajgir and the ruins of Nalanda included.','Both visits share the onward journey to Patna. Discuss walking distances before adding a hill visit.'],
      ['7-days-varanasi-bodhgaya-rajgir-nalanda-patna-kushinagar-tour-1','7 days · Kushinagar','The Mahaparinirvana Temple is central to your pilgrimage.','Continue beyond Patna to Kushinagar and keep the final travel arrangements within India.'],
      ['7-days-varanasi-bodhgaya-rajgir-nalanda-patna-kushinagar-lumbini-tour-1','7 days · Continue to Lumbini','You plan to cross into Nepal and can keep onward arrangements flexible.','The final sector runs from Kushinagar to Lumbini. We quote this route individually after checking the border and transport arrangements.']
    ]
  },
  braj: {
    title: 'Braj tours from Delhi: Agra, Ayodhya or Varanasi?',
    short: 'Delhi, Agra and Braj',
    lead: 'Choose the final city first. A Delhi round trip keeps flights simple. Finishing in Ayodhya or Varanasi avoids retracing the whole journey through Braj.',
    question: 'Which direction works if we have already booked flights?',
    answer: 'For arrival in Delhi and departure from Varanasi, choose the eight-day route for the temple towns or nine days for Agra too. With a flight home from Delhi, start the nine-day trip in Varanasi. Check the Agra date before buying tickets because the Taj Mahal closes to general visitors on Fridays.',
    options: [
      ['5-days-delhi-agra-mathura-vrindavan-tour','5 days · Delhi return','Your flights are both in Delhi and the Taj Mahal is a priority.','After Agra, continue through Mathura and spend a full day in Vrindavan. Keep the final drive back to Delhi in mind when choosing your flight.'],
      ['7-days-delhi-agra-mathura-vrindavan-ayodhya-tour','7 days · Add Ayodhya','You want both Braj and Ram Mandir in the same week.','Continue east after Vrindavan. This route includes Agra and finishes in Ayodhya.'],
      ['8-days-delhi-mathura-vrindavan-ayodhya-prayagraj-varanasi-tour','8 days · Finish in Kashi','You prefer the temple towns and Sangam over a stop in Agra.','Go straight to Mathura after Delhi. Prayagraj falls on the transfer day between Ayodhya and Varanasi.'],
      ['9-days-delhi-mathura-vrindavan-agra-ayodhya-prayagraj-varanasi-tour','9 days · Include Agra','You want the Taj Mahal and a final stay on the Ganges.','Add Agra between Vrindavan and Ayodhya. Finish in Varanasi and check departure time against the final morning.'],
      ['9-days-varanasi-prayagraj-ayodhya-agra-vrindavan-mathura-delhi-tour','9 days · Finish in Delhi','You arrive in Varanasi and fly home from Delhi.','Begin with the river and Kashi, then cross to Ayodhya via Prayagraj. Visit Agra before Braj and sleep in Delhi before departure.']
    ]
  },
  deoghar: {
    title: 'Deoghar in 2 days or Deoghar and Varanasi in 5?',
    short: 'Deoghar and Kashi by rail',
    lead: 'Both visits include Baidyanath and Basukinath. Your arrival time determines whether darshan fits on the first day. The five-day trip gives you a full temple day before travelling to Kashi.',
    question: 'What does the team need for a quotation?',
    answer: 'Send the travel date, number of guests and arrival time in Deoghar. For the combined trip, include the preferred train class and whether you have already booked tickets. We will check the rail connection and explain which transfers and services are included.',
    options: [
      ['deoghar-tour-in-two-days','2 days · Stay in Deoghar','You can arrive early enough for Baidyanath on the first day.','Keep the second morning for Basukinath. A late arrival or a very early departure can make the two visits difficult to combine.'],
      ['5-days-deoghar-varanasi-vande-bharat-tour','5 days · Continue to Kashi','You want both temple towns and prefer a rail connection.','Settle in on arrival and keep day two for the shrines. The train is planned for day three, subject to the timetable and seat availability.']
    ]
  }
};
export const comparePath = key => '/compare/' + key + '/';
