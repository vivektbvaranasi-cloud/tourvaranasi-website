// Each excerpt links to the individual public review on Tour Varanasi’s Tripadvisor listing.
// Short verbatim excerpts; reviewer names and individual review links verified.
const reviews = [
 ['Archana S','981000693','November 2024','Bharat was very accommodating and took us to all the places we wanted to go. Communication was excellent.'],
 ['frankief922','945709706','April 2024','We started with a sunrise boat ride which was extremely moving and peaceful.'],
 ['rajagopal b','956942526','June 2024','We had 5 day four nights tour of Ayodhya and Varanasi. The tour was very well organised.'],
 ['kechjo','945966458','April 2024','The sunrise boat tour was great and our guide provided a lot of interesting information and insight.'],
 ['Vago1994','969806583','September 2024','He was able to adapt our itinerary to my needs, weather and crowd.'],
 ['ajnath2021','891631782','May 2023','I had the same guide and driver for the entire trip which gave me much comfort.'],
 ['Journey21448214326','1062777359','June 2026','Watching the river, observing daily life, and experiencing the evening Aarti made the trip truly memorable.'],
 ['jeffktravel','1000142813','March 2025','Bharat was an excellent guide who helped me develop an appreciation for this amazing city.','www.tripadvisor.co.uk']
];
export function quote(i, tag='cite', cls='') {
 const [name,id,date,text,host = 'www.tripadvisor.in']=reviews[i];
 const url=`https://${host}/ShowUserReviews-g297685-d10366118-r${id}-Tour_Varanasi-Varanasi_Varanasi_District_Uttar_Pradesh.html`;
 return `<blockquote>“${text}”</blockquote><${tag}${cls?` class="${cls}"`:''}>${name} · ${date} · Tripadvisor</${tag}><a class="verified-review-link" href="${url}" target="_blank" rel="noopener noreferrer">Read the original review on Tripadvisor ↗</a>`;
}
export function refreshVerifiedReviews(html,file) {
 if(file==='index.html') return html.replace(/<blockquote>[\s\S]*?<\/blockquote>\s*<p class="review-name">[\s\S]*?<\/p>(?:<a class="verified-review-link"[\s\S]*?<\/a>)?/,quote(0,'p','review-name'));
 if(file==='plan-my-journey/index.html') return html.replace(/<blockquote>[\s\S]*?<\/blockquote>\s*<p>[\s\S]*?<\/p>(?:<a class="verified-review-link"[\s\S]*?<\/a>)?/,quote(7,'p'));
 if(file==='reviews/index.html') {
  const featured = [6, 7, 0, 2, 4, 5];
  const topics = ['Evening on the river','Understanding the city','Communication before and during a visit','Ayodhya and Varanasi','Adjusting to crowds and weather','Continuity with a guide and driver'];
  if (!html.includes('Browse all feedback')) html = html.replace('Private travel is remembered through the people who deliver it.', 'What guests say about their trips')
    .replace('A selection of feedback already published by Tour Varanasi guests.', 'Selected excerpts from Tripadvisor. Each links to the guest’s original review.')
    .replace('Existing Tour Varanasi feedback','Tour Varanasi')
    .replace('<div class="reviews">','<p><a href="https://www.tripadvisor.in/Attraction_Review-g297685-d10366118-Reviews-Tour_Varanasi-Varanasi_Varanasi_District_Uttar_Pradesh.html" rel="noopener noreferrer" target="_blank">Browse all feedback or share your own experience on Tripadvisor ↗</a></p><div class="reviews">');
  html = html.replace(/<strong class="guest-topic">[^<]+<\/strong>/g,'');
  let index = 0;
  return html.replace(/<blockquote>[\s\S]*?<\/blockquote>\s*<cite>[\s\S]*?<\/cite>(?:<a class="verified-review-link"[\s\S]*?<\/a>)?/g, () => '<strong class="guest-topic">'+topics[index]+'</strong>'+quote(featured[index++ % featured.length]));
 }
 if(['about-us/index.html','about-tour-varanasi/index.html'].includes(file)) {
  let i=0; return html.replace(/<blockquote>[\s\S]*?<\/blockquote>\s*<cite>[\s\S]*?<\/cite>(?:<a class="verified-review-link"[\s\S]*?<\/a>)?/g,()=>quote((i++)%reviews.length));
 }
 return html;
}
