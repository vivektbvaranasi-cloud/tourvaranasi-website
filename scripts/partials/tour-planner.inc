<section id="build-your-tour" aria-labelledby="bp-title" data-enquiry-location="tour-builder">
  <div class="container">
    <div class="bp-intro">
      <span class="bp-kicker">Compare private itineraries</span>
      <h2 id="bp-title">Build your own Varanasi tour</h2>
      <p>Choose your pace. Starting prices include GST and a minimum charge for two guests.</p>
    </div>
    <div class="bp-options" role="radiogroup" aria-label="Days in Varanasi">{{CHOICES}}</div>
    <div id="bp-tools" hidden>
      <div class="bp-columns">
        <div class="bp-controls">
          <h3>Make it yours</h3>
          <div class="bp-pair">
            <label>Start date <small>Optional</small><input type="date" id="bp-start" aria-describedby="bp-error"></label>
            <label>Adults<input id="bp-guests" type="number" inputmode="numeric" min="1" max="999" step="1" value="2" required aria-describedby="bp-error"></label>
          </div>
          <label>Your priority
            <select id="bp-focus">
              <option value="classic">A mix of the river, temples and old city</option>
              <option value="temple">More time for temple darshan</option>
              <option value="walk">Old-city markets and local crafts</option>
              <option value="slow">Shorter walks and more rest stops</option>
            </select>
          </label>
          <label>Add an experience <small>Optional</small>
            <select id="bp-extra"><option value="">Tour only</option>{{EXTRAS}}</select>
          </label>
          <label class="bp-check"><input type="checkbox" id="bp-hotel">Include hotel options in my quote</label>
          <div class="bp-summary" aria-live="polite" aria-atomic="true">
            <strong id="bp-total"></strong>
            <span id="bp-maths"></span>
            <span id="bp-error" role="alert"></span>
          </div>
          <p class="bp-fine">Includes a private car, local guide, sunrise boat, listed entry fees and reserved ghat chairs for Aarti. Hotels, meals and transfers for extras are separate. Ask for child rates or a group vehicle quote.</p>
        </div>
        <div class="bp-route">
          <h3 id="bp-heading">Your route</h3>
          <ol id="bp-days"></ol>
          <p id="bp-conditions"></p>
          <p class="bp-fine">We confirm timings, access and the final price for your dates. Boating depends on river conditions.</p>
          <a id="bp-enquire">Check availability by email</a>
          <form class="bp-download" id="bp-request" name="itinerary-downloads" method="POST" data-netlify="true" netlify-honeypot="website" data-brochure-request="Varanasi">
            <input type="hidden" name="form-name" value="itinerary-downloads">
            <input type="hidden" name="itinerary" value="Personalised Varanasi itinerary">
            {{PDF_FIELDS}}
            <label>Name on PDF <small>Optional</small>
              <input type="text" id="bp-name" maxlength="56" autocomplete="off" placeholder="Guest name" aria-describedby="bp-local">
            </label>
            <button type="submit" id="bp-pdf">Download PDF ↓</button>
            <p class="bp-fine">We’ll use your email and travel requirements to follow up on your request. <a href="/privacy-policy/">Privacy policy</a></p>
          </form>
          <span class="bp-fine" id="bp-local">The name stays on your device. It appears only on your itinerary.</span>
          <p id="bp-status" role="status"></p>
        </div>
      </div>
    </div>
    <p class="bp-more">Want longer in the city? <a href="/tours/4-days-varanasi-tour/">Explore four days from {{FOUR_DAY}} per person →</a></p>
  </div>
</section>
