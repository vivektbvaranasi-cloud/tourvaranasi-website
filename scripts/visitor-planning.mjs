import { readFile, writeFile } from 'node:fs/promises';
import { formatTourPrice } from './tour-rate.mjs';

const date = '2026-12-24';
const hindi = '/blogs/post/banaras-ghumne-ke-liye-kitne-din-chahiye/';
const sangam = '/travel-guide/prayagraj-for-senior-citizens/';
const kashi = '/travel-guide/varanasi-tour-for-senior-citizens/';
const ram = '/travel-guide/ayodhya-ram-mandir-wheelchair-assistance/';
const one = '/tours/varanasi-tour-in-one-day/';
const two = '/tours/varanasi-tour-in-two-days/';
const three = '/tours/varanasi-tour-in-three-days/';
const ayodhya = '/tours/ayodhya-tour-in-two-days/';
const circuit = '/tours/6-days-varanasi-prayagraj-ayodhya-tour-2/';
const link = (url, text) => `<a href="${url}">${text}</a>`;
const price = (url, label) => `<li>${link(url,label)} के लिए दो लोगों का कुल शुरुआती खर्च ₹${formatTourPrice(url,2)} है।</li>`;
function email(subject, request, label) {
  const url = 'mailto:tours@tourvaranasi.com?subject='+encodeURIComponent(subject)+'&amp;body='+encodeURIComponent(request);
  return link(url,label);
}

export const familyGuides = [
  {n:120,url:hindi,lang:'hi',title:'बनारस घूमने के लिए कितने दिन चाहिए? 1, 2 और 3 दिन का प्लान',
  description:'काशी विश्वनाथ दर्शन, गंगा आरती, सुबह की नाव और सारनाथ के लिए कितना समय रखें? ट्रेन के समय के हिसाब से यात्रा चुनें और दो लोगों का खर्च देखें।',
  hero:'/assets/images/guest_sunrise_diya_couple.webp',heroAlt:'बनारस में सुबह गंगा पर नाव की सैर',
  content:`<div class="tv-editorial" lang="hi"><p class="lead"><strong>पहली बार बनारस आ रहे हैं तो दो रातें और तीन दिन रखें।</strong> पहले दिन शाम की गंगा आरती, दूसरे दिन काशी विश्वनाथ के दर्शन और तीसरे दिन सारनाथ आसानी से अलग रख सकते हैं। अगर आपकी ट्रेन सुबह पहुँचती है और अगले दिन रात में लौटती है, तो एक रात में भी काशी के मुख्य दर्शन हो सकते हैं।</p>
<p>मिसाल के लिए, शुक्रवार रात को पहुँचकर रविवार सुबह लौटने में कागज़ पर तीन दिन दिखते हैं। घूमने के लिए आपके पास सिर्फ़ शनिवार है। होटल बुक करने से पहले देखिए कि बनारस में आपको कितनी सुबह और कितनी शाम मिलेंगी।</p>
<h2>एक दिन में क्या देखें?</h2>
<p>अगर आप पिछली रात बनारस आ चुके हैं तो सुबह घाट पर जाएँ। नाव चलने की अनुमति हो और मौसम साफ़ हो तो सूर्योदय के समय नदी से घाट देखें। नाश्ते के बाद श्री काशी विश्वनाथ के दर्शन के लिए निकलें। अगर मंदिर में दर्शन ही यात्रा का मुख्य उद्देश्य है तो पहले मंदिर जाएँ और नाव का कार्यक्रम लचीला रखें।</p>
<p>दोपहर में भोजन करके थोड़ा आराम करें। शाम को दशाश्वमेध घाट की आरती के लिए समय से निकलें। गाड़ी जहाँ रुकती है वहाँ से घाट तक पैदल जाने और आरती के बाद भीड़ से बाहर निकलने में भी समय लगता है। उसी रात ट्रेन हो तो स्टेशन का नाम और गाड़ी छूटने का समय देखकर तय करें कि पूरी आरती देख पाएँगे या नहीं।</p>
<h2>दो दिन और एक रात का कार्यक्रम</h2>
<p><strong>पहला दिन</strong> सुबह होटल में सामान रखकर काल भैरव मंदिर जाएँ। दोपहर में आराम के बाद पुराने शहर की गलियाँ देखें और गंगा आरती के लिए घाट पहुँचें। ट्रेन देर से आए तो गलियों की सैर छोड़ दें।</p>
<p><strong>दूसरा दिन</strong> सुबह नाव और फिर विश्वनाथ मंदिर के लिए समय रखें। दर्शन के बाद पास में विशालाक्षी मंदिर जा सकते हैं। वापसी देर शाम हो तो बीएचयू का नया विश्वनाथ मंदिर या सारनाथ चुनें। दोनों जगह जाने से पहले होटल से सामान लेने और स्टेशन पहुँचने का समय जोड़ लें।</p>
<h2>तीन दिन हों तो सारनाथ कब जाएँ?</h2>
<p>पहले दिन आरती और दूसरे दिन काशी विश्वनाथ के दर्शन रखें। दूसरे दिन शाम को संकट मोचन मंदिर और दुर्गा कुंड की तरफ़ जा सकते हैं। तीसरे दिन आधा दिन सारनाथ के लिए बचाएँ। वहाँ धमेख स्तूप, पुरातात्त्विक परिसर और संग्रहालय देख सकते हैं। शुक्रवार को संग्रहालय बंद रहता है। अगर आपकी वापसी शुक्रवार को है और संग्रहालय देखना ज़रूरी है तो सारनाथ का कार्यक्रम दूसरे दिन रखिए।</p>
<h2>माता-पिता साथ हों तो कहाँ ठहरें?</h2>
<p>होटल से पूछें कि गाड़ी मुख्य दरवाज़े तक आती है या किसी चौराहे पर उतरना पड़ता है। लिफ़्ट तक पहुँचने में भी सीढ़ियाँ हो सकती हैं। घाट किनारे कमरा पसंद आए तो सामान ले जाने की व्यवस्था और नाव बंद होने पर सड़क से पहुँचने का रास्ता पूछें।</p>
<p>आरती के लिए कुर्सी तय होने के बाद भी उस तक पहुँचने का रास्ता जानना ज़रूरी है। परिवार में किसी को सीढ़ियाँ उतरने में परेशानी हो तो उसी घाट की तस्वीर मँगाएँ जहाँ से नाव पर चढ़ना है। ${link(kashi,'बुज़ुर्गों के साथ काशी यात्रा की अंग्रेज़ी गाइड')} में ऐसे कई सवाल दिए गए हैं।</p>
<h2>दो लोगों का कितना खर्च आएगा?</h2>
<p>नीचे निजी टूर के शुरुआती दाम हैं। हर लिंक पर उस दिन का पूरा कार्यक्रम देख सकते हैं।</p><ul>${price(one,'एक दिन की सैर')}${price(two,'दो दिन की यात्रा')}${price(three,'तीन दिन की यात्रा')}</ul>
<p>इन दामों में जीएसटी शामिल है। होटल, भोजन और ट्रेन या हवाई टिकट अलग हैं। निजी गाड़ी, स्थानीय गाइड, सुबह की नाव और आरती की कुर्सियों का विवरण चुने हुए कार्यक्रम में जाँच लें। नाव उस दिन की अनुमति और नदी की स्थिति पर निर्भर करती है।</p>
<h2>स्टेशन से होटल तक कैसे जाएँ?</h2>
<p>अपने टिकट पर वाराणसी जंक्शन (BSB), बनारस (BSBS) या पं. दीन दयाल उपाध्याय जंक्शन (DDU) में से जो नाम लिखा है वही ड्राइवर को भेजें। आते और जाते समय अलग स्टेशन भी हो सकते हैं। होटल गली में हो तो पहले से तय कर लें कि सामान लेकर किस जगह मिलना है।</p>
<p>${email('बनारस यात्रा का कार्यक्रम','नमस्ते, कृपया हमारे लिए बनारस का कार्यक्रम और कुल खर्च भेजें। हम आने और जाने की तारीख, ट्रेन का समय, यात्रियों की संख्या और पैदल चलने में सहायता की ज़रूरत नीचे लिख रहे हैं।\r\n','अपनी यात्रा की जानकारी ईमेल करें')} या ${link('/blogs/post/how-many-days-in-varanasi/','अंग्रेज़ी में एक से चार दिन के विकल्प देखें')}।</p></div>`},
  {n:121,url:sangam,title:'Prayagraj with Senior Citizens: Planning a Sangam Visit',
  description:'Plan the walk from parking, check wheelchair access at the river and choose between a Sangam boat ride and a shorter visit from the bank.',
  hero:'/assets/images/user/prayagraj-sangam.jpg',heroAlt:'The riverbank at Triveni Sangam in Prayagraj',
  content:`<div class="tv-editorial"><p class="lead">If a parent uses a wheelchair, ask for a short video of the route from the last vehicle stop to the water on your visit date. A photograph of the boat alone leaves out the part that often decides whether everyone can join the outing.</p>
<h2>What does your parent want to do at Sangam?</h2>
<p>Start by asking whether they want to see the river, offer prayers on the bank or go out by boat to the confluence. A family travelling together can make different choices. If your father wants to sit by the river while others take a boat, arrange a place he is comfortable waiting and agree who will stay with him. Confirm that the chosen point has seating before the group separates.</p>
<h2>Trace the route in both directions</h2>
<p>Ask your driver for the closest permitted stopping point and whether the car can wait there. If the return pickup is elsewhere, include that stretch in your estimate. Ask the local contact to describe the surface between the road and the bank. A short sandy patch can be harder for someone using a wheelchair than a much longer paved approach.</p>
<p>Measure the plan against a familiar outing. Someone who manages the distance from home to the neighbourhood shop with a break may find a long stretch without a seat tiring. Ask where the first place to sit is, how far the next one is and where a usable toilet is located. Check these again if traffic arrangements change.</p>
<h2>Can a wheelchair go on the boat?</h2>
<p>Never assume that a chair can roll straight aboard. Ask the operator to show the boarding point, the height difference between bank and boat and the seat available inside. Check how the guest would get out again. If a person needs continuous wheelchair support, choose a bank visit unless a suitable accessible transfer and boat have been confirmed.</p>
<p>Ask where a folding chair will be kept and who will bring it back to the landing. Confirm that the same landing can be used on the return. Check local operating permissions and suitable life jackets before setting off. If anyone is unsure about boarding, keep the family together on shore. The ${link('/blogs/post/triveni-sangam-boat-ride-prayagraj/','Sangam boat guide')} explains what the river outing involves.</p>
<h2>A morning with room to change plans</h2>
<p><strong>After breakfast</strong> go directly to the agreed drop point and let one relative check the approach while the rest of the party waits somewhere comfortable. Decide on the boat only after seeing the conditions. Keep time afterwards for a seated break and a change of clothes if anyone has bathed.</p>
<p><strong>Before lunch</strong> decide together whether to add Bade Hanuman Mandir. Check the queue and approach independently of the river arrangements. A short visit to one place may be enough. If you are returning to Varanasi that afternoon, save some energy for the drive and the route from your hotel drop point to your room.</p>
<h2>Day trip or overnight stay?</h2>
<p>A day trip works best when the river is your single priority and everyone is comfortable with two drives. Consider staying overnight when the group needs a long midday break or when you are continuing to Ayodhya. During major bathing dates, confirm the permitted vehicle zone before committing to either plan. A hotel near the river on a map may still involve a long approach.</p>
<p>For a longer trip, compare ${link(circuit,'the six-day Varanasi, Prayagraj and Ayodhya itinerary')} with the walking arrangements for ${link(kashi,'the ghats in Varanasi')} and ${link(ram,'Ram Mandir in Ayodhya')}. Ask for assistance separately at each stop.</p>
<p>${email('Prayagraj river access','Please check the drop point, seating, wheelchair arrangements and a bank-only option for our Sangam visit. I will include our date, starting city, group size and walking limits below.\r\n','Email us for a Sangam access plan')} before reserving the boat.</p></div>`}
].map(a=>({...a,path:a.url.slice(1)+'index.html',kind:'custom',published:date,editorial:true,seoTitle:a.title,group:'Travel planning'}));

const edits = {
  'how-many-days-in-varanasi':[
    'How Many Days in Varanasi? 1, 2 or 3 Days by Arrival Time',
    'Arriving late or leaving early? Count your mornings and evenings to fit in Kashi Vishwanath, Ganga Aarti, a boat ride and Sarnath.',
    `Two full days suit most first visits. Arrive Friday night and leave Sunday morning, though, and Saturday is your only full day. Keep that morning for darshan and that evening for Aarti. With a second morning, add Sarnath. <a lang="hi" href="${hindi}">हिंदी में पढ़ें और दो लोगों का खर्च देखें।</a>`,
    two,'Compare the two-day tour','Choose a stay length','send your train or flight times and the visit you most want to keep'],
  'what-to-wear-in-varanasi':[
    'What to Wear in Varanasi: Temples, Ghats and Boat Rides',
    'Pack for a temple visit, a cool morning on the Ganga and an evening on the ghats. See which shoes, layers and bags are practical for each stop.',
    'For a day that starts on a boat and ends at the temple, try loose trousers, a top that covers the shoulders and shoes with grip that slip off easily. Take a light layer for the river. For a specific ritual, check the dress instructions on your booking.',
    one,'See the day from sunrise to Aarti','Packing for a private tour','tell us your month and which temple ritual you plan to attend'],
  'saryu-aarti-ayodhya-ram-ki-paidi':[
    'Saryu Aarti in Ayodhya: Timing, Naya Ghat and Ram Ki Paidi',
    'Planning an evening in Ayodhya? Check where to meet for Saryu Aarti, when to leave your hotel and how to arrange seating and the walk back.',
    'For Saryu Aarti, ask for the ceremony time and a named meeting point at Naya Ghat for your date. Ram Ki Paidi covers several ghats. If you want to walk along the water, do that first and finish near your viewing place. Agree on a return meeting point before the crowd disperses.',
    ayodhya,'See how the evening fits a two-day Ayodhya stay','Saryu Aarti seating','share your hotel and how many people need seats or help with steps'],
  'kashi-vishwanath-temple-darshan-guide':[
    'Kashi Vishwanath Darshan: Entry, Lockers and Sugam Darshan',
    'Plan your approach to Kashi Vishwanath Temple in Varanasi. Compare regular and Sugam Darshan, arrange lockers and agree where to meet after security.',
    `Plan a dedicated old-city visit. Choose regular darshan or check the availability of Sugam Darshan for your date. If you want the opening ceremony, you need a separate ${link('/blogs/post/kashi-vishwanath-mangla-aarti-booking/','Mangla Aarti booking')}. Before leaving your phone in a locker, write down the return meeting point and give everyone a copy.`,
    two,'Plan a morning for Kashi Vishwanath','Temple approach and darshan','mention your preferred darshan and whether anyone needs a shorter walk'],
  'where-to-stay-in-varanasi':[
    'Where to Stay in Varanasi: Ghats, Assi or Cantonment?',
    'Choose a Varanasi hotel by car access, steps, luggage and sunrise plans. Compare the old ghats, Assi, Nadesar and Cantonment for a first visit.',
    `Choose a ghat stay for early walks by the Ganga, Assi for mornings around the southern ghats, or a road-accessible hotel in Nadesar or Cantonment for easier transfers. With heavy luggage, ask how you will reach reception if boats stop. See ${link(kashi,'hotel checks for older guests')}.`,
    three,'Compare pickup needs over three days','Hotel access check','send your hotel shortlist, arrival time and luggage count'],
  'varanasi-in-march':[
    'Varanasi in March 2027: Holi, Weather and Temple Visits',
    'Choose when to visit Varanasi in March 2027 for Holi or a quieter temple trip. Plan morning walks, afternoon breaks and hotel access on colour days.',
    'For a quieter March visit, keep darshan and luggage transfers away from the busiest colour celebrations. If Holi is the reason for your trip, ask how you will get back to your hotel on foot. Plan the longest walk early and leave the warmer afternoon for lunch and rest.',
    three,'Adapt a three-day visit around Holi','March travel dates','tell us whether you want to join Holi or avoid crowded lanes'],
  'kashi-vishwanath-mangla-aarti-booking':[
    'Kashi Vishwanath Mangla Aarti: Tickets, Time and Entry',
    'Check official Mangala Aarti booking, reporting time and the correct hotel night in Varanasi. See how to plan darshan if tickets sell out.',
    `Check the ${link('https://shrikashivishwanath.org/general/daily_schedule','Temple Trust schedule')} and use the booking portal for your date. Follow the reporting time and gate on your confirmation. If tickets sell out, keep the morning for ${link('/blogs/post/kashi-vishwanath-temple-darshan-guide/','regular darshan')}. A car or guide reservation does not secure Aarti entry.`,
    two,'See a two-day plan with an overnight stay','Early temple transfer','include your hotel and confirmed reporting time, or ask about a regular darshan plan'],
  'varanasi-tour-for-senior-citizens':[
    'Varanasi for Senior Citizens: Wheelchairs, Ghats and Darshan',
    'Plan three gentle days in Varanasi with older parents. Check wheelchair support, temple approaches, Ganga Aarti seating and alternatives to boarding a boat.',
    'Choose the hotel by the route from car to room. Then check the walk to the temple, the steps to the Aarti seat and the return climb from the boat separately. A wheelchair arranged for one visit may only cover part of that route.',
    three,'Review the three-day itinerary','Varanasi with older parents','tell us how far each guest can walk before a seated break and whether steps are possible']
};
const extras = {
 'sarnath-from-varanasi':['/tours/varanasi-sarnath-tour/','See the private Sarnath tour','Sarnath pickup and return','send your hotel, preferred date and the time you need to be back'],
 'varanasi-in-january':[three,'Compare a three-day winter plan','January boat and darshan plan','send your travel dates and let us know which morning is free if fog delays boating'],
 'ayodhya-ram-mandir-darshan-guide':[ayodhya,'Compare two days in Ayodhya','Ayodhya darshan plan','share your arrival time and any assistance you need on the temple approach'],
 'triveni-sangam-boat-ride-prayagraj':[circuit,'See the six-day pilgrimage route','Sangam boat and bank options','tell us your starting city and whether everyone intends to board'],
 'varanasi-in-december':[two,'Compare a two-day winter visit','December in Varanasi','send your dates and arrival time so we can check the first evening'],
 'varanasi-to-ayodhya-by-road':['/tours/5-days-varanasi-ayodhya-tour-1/','Compare a five-day Varanasi and Ayodhya tour','Road journey to Ayodhya','include your pickup area, luggage count and preferred arrival time'],
 'ayodhya-ram-mandir-wheelchair-assistance':[ayodhya,'Review the two-day Ayodhya itinerary','Wheelchair support in Ayodhya','specify whether you need temple assistance only or support from the hotel and back']
};
const access = {
 'varanasi-tour-for-senior-citizens':`<h2>Three days with one main outing each day</h2>
<p><strong>Day one, the evening ghats.</strong> After lunch and a rest, decide whether to go out for Aarti. Ask how many steps separate the last drop point from the chair and whether there is a handrail. Arrange for the same person to accompany your parent back after the crowd thins. If your train is late, save the evening for a meal together.</p>
<p><strong>Day two, Kashi Vishwanath.</strong> Agree where the wheelchair will be delivered, who will push it and where assistance ends. Check the route after security with the temple desk. If your parent cannot stand in a queue, make this clear when asking about arrangements. Choose a landmark to meet at afterwards and keep the afternoon free.</p>
<p><strong>Day three, choose the river or Sarnath.</strong> If the group wants a boat, first check the descent, the step into the boat and the climb back. Someone who can manage a few steps at home may still find an uneven landing difficult. Ask to see the boarding point before deciding. If the river is unsuitable, choose a shorter outing by car with a confirmed resting place, or have breakfast together before checkout.</p>
<p>Allow a third night if your departure would cut the last outing short. For a longer pilgrimage, check ${link(ram,'Ayodhya wheelchair handovers')} and ${link(sangam,'Sangam bank access')} separately.</p>`,
 'ayodhya-ram-mandir-wheelchair-assistance':`<h2>Who meets you after darshan?</h2><p>Before handing over a hired chair, agree where the attendant will wait and who will meet the guest at the exit. Write down that spot for everyone. If an older relative cannot stand while a second chair is collected, confirm a seated waiting place and a continuous handover before leaving the hotel.</p><p>For the next stop, compare ${link(kashi,'steps at the Varanasi ghats')} and ${link(sangam,'the approach to Sangam in Prayagraj')}.</p>`,
 'triveni-sangam-boat-ride-prayagraj':`<p>Travelling with a wheelchair user? ${link(sangam,'Check the route from parking to the river and plan a bank visit')} before choosing a boat.</p>`
};
const slug = a => a.url.split('/').at(-2);
export function preparePlanning(articles) {
  for(const a of articles) {
    const edit=edits[slug(a)];
    if(edit) Object.assign(a,{title:edit[0],seoTitle:edit[0],description:edit[1]});
    if(edit || extras[slug(a)]) a.modified=date;
  }
}
export async function finishPlanning(articles) {
  for(const a of articles) {
    const key=slug(a), edit=edits[key], offer=extras[key] || edit?.slice(3);
    if(!offer) continue;
    const file=a.url.slice(1)+'index.html';
    let html=(await readFile(file,'utf8')).replace(/<!-- visit-choice -->[\s\S]*?<!-- end-choice -->/g,'');
    const [target,label,subject,request]=offer;
    if(edit) {
      const [title,description,lead]=edit;
      html=html.replace(/(<h1[^>]*>[^<]+<\/h1><p>)[^<]+/,(_,start)=>start+description)
        .replace(/(<div class="breadcrumbs">.*?<\/a> \/ <a href="\/blogs\/">Travel Guide<\/a> \/ )[^<]*/,(_,start)=>start+title);
      html=html.replace(/<title>.*?<\/title>/,'<title>'+title+'</title>').replace(/<h1\b[^>]*>.*?<\/h1>/,'<h1>'+title+'</h1>')
       .replace(/<meta\b[^>]*>/gi,tag=>{
         const name=tag.match(/(?:name|property)="([^"]+)"/)?.[1];
         const value=['description','og:description','twitter:description'].includes(name)?description:['og:title','twitter:title'].includes(name)?title:null;
         return value?tag.replace(/content="[^"]*"/,'content="'+value+'"'):tag;
       });
      const quick=/(<div class="quick-answer"><strong>[^<]*<\/strong><p>)[\s\S]*?<\/p>/;
      if(quick.test(html)) html=html.replace(quick,(_,start)=>start+lead+'</p>');
      else html=html.replace(/<p class="lead">[\s\S]*?<\/p>/,'<p class="lead">'+lead+'</p>');
      if(!html.includes(lead)) throw Error('Missing lead '+key);
    }
    html=html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)<\/script>/g,(_,open,raw)=>{
      const data=JSON.parse(raw);
      for(const obj of data['@graph']||[data]) {
        if(edit && obj['@type']==='BreadcrumbList' && obj.itemListElement?.length) obj.itemListElement.at(-1).name=a.title;
        if(['BlogPosting','Article','WebPage'].includes(obj['@type'])) {
          obj.dateModified=date;
          if(edit) {obj.description=a.description;obj[obj['@type']==='WebPage'?'name':'headline']=a.title;}
        }
      }
      return open+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>';
    });
    const prompt=email(subject,'Hello Tour Varanasi, please quote for our visit. We will '+request+'.\r\nTravel dates and group size: ','email our team');
    const block=`<!-- visit-choice -->${access[key]||''}<aside class="related-links"><p>${link(target,label)}. For a tailored quote, ${prompt} and ${request}.</p></aside><!-- end-choice -->`;
    const start=html.indexOf('<section class="section narrow prose">');
    const headings=[...html.slice(start).matchAll(/<h2\b/g)];
    if(start<0 || !headings.length) throw Error('Missing prose '+key);
    const position=start+headings[access[key]?0:Math.min(2,headings.length-1)].index;
    await writeFile(file,html.slice(0,position)+block+html.slice(position));
  }
}
