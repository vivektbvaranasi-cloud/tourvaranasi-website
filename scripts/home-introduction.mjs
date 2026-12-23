const introduction = `<!-- TV_HOME_INTRO_START -->
<section class="home-welcome" aria-labelledby="home-welcome-title">
  <div class="home-welcome-inner">
    <h2 id="home-welcome-title">Where to go after Varanasi</h2>
    <p>Continue to Prayagraj and Ayodhya for a pilgrimage, or travel from Sarnath to Bodh Gaya on the Buddhist circuit. Our team can arrange the guides, drives and overnight stops around your dates.</p>
  </div>
</section>
<section class="home-reviews-strip" aria-labelledby="home-reviews-title">
  <div class="home-reviews-inner">
    <h2 id="home-reviews-title">Reviews &amp; travel features</h2>
    <div class="home-review-brands">
      <a href="https://www.tripadvisor.in/Attraction_Review-g297685-d10366118-Reviews-Tour_Varanasi-Varanasi_Varanasi_District_Uttar_Pradesh.html" target="_blank" rel="noopener noreferrer" aria-label="Tour Varanasi guest reviews on Tripadvisor (opens in a new tab)"><span class="review-brand-name">Tripadvisor</span><span class="review-brand-caption">Guest reviews ↗</span></a>
      <a href="https://www.trustpilot.com/review/tourvaranasi.com" target="_blank" rel="noopener noreferrer" aria-label="Tour Varanasi guest reviews on Trustpilot (opens in a new tab)"><span class="review-brand-name">Trustpilot</span><span class="review-brand-caption">Guest reviews ↗</span></a>
      <a href="https://www.tourradar.com/o/tour-varanasi" target="_blank" rel="noopener noreferrer" aria-label="Tour Varanasi tours and reviews on TourRadar (opens in a new tab)"><span class="review-brand-name">TourRadar</span><span class="review-brand-caption">Tours &amp; reviews ↗</span></a>
      <a href="https://bazartravels.com/3-days-in-varanasi-first-time-guide/" target="_blank" rel="noopener noreferrer" aria-label="Read the Varanasi travel feature on Bazar Travels (opens in a new tab)"><span class="review-brand-name">Bazar Travels</span><span class="review-brand-caption">Travel feature ↗</span></a>
    </div>
  </div>
</section>
<!-- TV_HOME_INTRO_END -->`;

export function refreshHomeIntroduction(html) {
  html=html.replace(/<!-- TV_HOME_INTRO_START -->[\s\S]*?<!-- TV_HOME_INTRO_END -->\s*/g,'');
  html=html.replace(/<section\b[^>]*class="intro section-white"[^>]*>[\s\S]*?<\/section>\s*/g,'');
  const experiences = '<section class="experiences section-sand">';
  if (!html.includes(experiences)) throw new Error('Homepage experiences section missing.');
  return html.replace(experiences, introduction + '\n' + experiences);
}
