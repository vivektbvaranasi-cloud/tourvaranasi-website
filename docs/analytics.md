# Enquiry measurement

Production web stream: **Tour Varanasi Website**, Measurement ID `G-NFN4DYHCEL`, configured 26 September 2026. Enhanced measurement is disabled; this script sends the intended page views and enquiry actions.

The shared script captures source information in Netlify enquiry and brochure request records even when optional analytics is declined or no GA4 property is configured. WhatsApp links add the current page to their editable suggested message. When someone moves from a guide to a different page, the draft also identifies the guide by its public path. Recognised ChatGPT agent links (`utm_source=chatgpt`, `utm_medium=referral`, `utm_campaign=business_agent`) add “Found via: Tour Varanasi on ChatGPT”. Brochure links (`utm_source=itinerary_pdf` and `utm_campaign=city_brochures`) add “Found via: Tour Varanasi itinerary PDF”. Other campaign values stay out of the message. Neither action proves that a WhatsApp message was sent or a booking was made. The analytics choice is available from the footer without an automatic visitor prompt. New visitors are not tracked in GA4 unless they choose Allow analytics there.

## Finding AI enquiries

Search received emails for “Found via: ChatGPT”, “Found via: Gemini”, “Found via: Perplexity”, “Found via: Claude” or “Found via: Microsoft Copilot”. The visitor can edit the source line before sending. For Netlify submissions, filter the ai_referral column by chatgpt, gemini, perplexity, claude or copilot. Keep brochure requests separate from trip enquiries. Deduplicate actual guest requests when combining email and form records.

The source comes from a recognised referring hostname or campaign tag. A blank field means the source was not identified. Ordinary Google and Bing visits remain unclassified. An email click opens a draft and cannot confirm delivery. Signed-in assistant apps may omit the referral entirely.

## Activate GA4

Set the site's Netlify build environment variable `GA4_MEASUREMENT_ID` to the owner's `G-...` web-stream ID, then rebuild. Do not add a second GTM or gtag loader. An empty ID leaves Google Analytics disabled. The script loads Google Analytics only after the visitor allows optional analytics.

In the GA4 web stream, disable enhanced measurement **Form interactions**, to avoid confusing automatic submit attempts with accepted enquiries. Disable automatic page changes based on browser history if enabled; this static site explicitly sends page views. Review any existing GTM tags before using this implementation.

| Event | Meaning | Key event? |
| --- | --- | --- |
| `generate_lead` | Netlify accepted a trip enquiry form POST with a successful HTTP response | Yes, as an enquiry; not a qualified lead or booking |
| `brochure_request` | Netlify accepted an itinerary PDF request. The event carries the published tour city and duration | No |
| `email_click` | A visitor clicked an enquiry email link | No |
| `whatsapp_click` | A visitor clicked the business WhatsApp link | No |
| `page_view` | Consented page visit | No |

No `purchase` or booking event is emitted. Count confirmed bookings from the booking system or a separately verified offline process. Spam filtering, ad blockers, declined consent and network interruptions mean GA4 and Netlify totals can differ. Use the form service as the operational source of received enquiries. Netlify groups PDF requests under `itinerary-downloads`. A visitor can use the PDF form with analytics declined or JavaScript disabled. Without JavaScript, the form captures its source page and selected itinerary.

Register event-scoped custom dimensions for `ai_referral`, `source_page`, `landing_page`, `enquiry_origin_page`, `form_name` and `link_location` for useful reporting. For brochure reporting, add `tour_city` and `duration_days` as event-scoped dimensions. Events also carry `referring_domain`, `utm_source`, `utm_medium` and `utm_campaign`. Source page is the submitted form's page; enquiry origin is the preceding page for Plan My Journey when available. Landing page is the first page in the browser-tab session, reset after 30 minutes without a page load when a different external referrer is detected or when a new explicitly tagged campaign begins. This is attribution context, not proof of a single page causing a conversion.

Form answers, contact details and full URL queries are never deliberately included in event payloads. Keep campaign labels free of personal information. Source fields contain page paths, a referring domain and campaign labels, not arbitrary query strings. Analytics preferences can be changed in the footer when GA4 is configured.

For the December itinerary button, filter GA4 to event `whatsapp_click`, source page `/blogs/post/varanasi-in-december/` and link location `december_itinerary`. For the Sarnath title change, filter the Search Console Web performance report to the exact page `/blogs/post/sarnath-from-varanasi/` and compare clicks, impressions, CTR and average position across equal periods before and after deployment.

## Attribute enquiries to travel guides

Register `referring_guide` as an event-scoped GA4 custom dimension. It contains the most recent individual article path under `/blogs/post/` or `/travel-guide/` in this visit. A visitor who reads a January guide, opens the tour selector, then submits a trip request on the planner will have these separate values.

| Field | Example |
| --- | --- |
| `landing_page` | `/blogs/post/varanasi-in-january/` |
| `referring_guide` | `/blogs/post/varanasi-in-january/` |
| `enquiry_origin_page` | `/tours/` |
| `source_page` | `/plan-my-journey/` |

A later article replaces the earlier guide. The blog listing and intermediate tour pages leave it intact. The field resets with the existing session or campaign reset. In a fresh tab or with blocked storage, the immediate same-origin referrer can identify the article if the browser supplies it. A blank value means no matching guide was available.

The build registers this field for Netlify enquiries and PDF requests and embeds the published path list in the cached analytics script. Unknown paths, query strings and fragments cannot become guide values. The WhatsApp draft shows the guide once, omitting a separate guide line on the article itself. A guest can change the message before sending. The tour selector can put `data-enquiry-location="tour-builder"` on its WhatsApp link or a parent element to report `link_location=tour_builder`. The script leaves the guest’s chosen text out of GA4.

For a monthly comparison, group received Netlify enquiries by `referring_guide` and keep brochure requests separate. Compare the guide values on consented `generate_lead`, `brochure_request` and `whatsapp_click` events as separate measures. Count a WhatsApp enquiry only when a message actually arrives. A guide can assist a booking even if it was neither the first page nor the last.

## Reconcile enquiries and bookings

In the team’s private enquiry or booking register, count one case per travelling party and trip. Record a qualified enquiry when the party contacts the team with a genuine, actionable trip or quotation request. Check for an existing case if someone emails after sending a WhatsApp message. Record the received source label or website form attribution against the case, leaving it unknown when the source is unavailable. Count a confirmed booking against the same case only when the usual booking record confirms it. Compare first enquiries and subsequent bookings by source using aggregate counts. Keep names, contact details and booking references out of GA4. A brochure form or WhatsApp click alone does not qualify a case.

## Verification

Run `node --test tests/analytics.test.mjs`. These tests mock form delivery and never create a live enquiry. The production build runs `scripts/enquiry-tracking.mjs` after page generation and before cache busting. It registers a union of each named form's fields so Netlify recognizes attribution and dynamically enhanced About form fields.

After setting the real ID, check GA4 DebugView/Realtime with analytics allowed: one accepted form should produce one `generate_lead`; a rejected request and a direct/reloaded thank-you page should produce none. An accepted PDF request should produce one `brochure_request` with the city and number of days. Opening the PDF again must not emit another request event. A WhatsApp click should produce only `whatsapp_click`. A real end-to-end form test creates an operational enquiry and should be clearly labelled and coordinated by the owner.

### Enquiry progress

Use consented sessions with enquiry_start as the funnel base. Compare with generate_lead for the same form_name in the same session. Exclude brochure_request and report email_click separately because opening a mail app gives no delivery confirmation. Do not use all historical submissions as the numerator for this new cohort.

- enquiry_start fires on the first edit to an eligible form.
- enquiry_invalid fires once per started form on browser validation failure.
- enquiry_error counts failed submission attempts. A visitor can retry successfully.
- enquiry_exit is a pagehide signal for open forms. It excludes accepted and pending requests and back/forward cache transitions. Mobile closures can be missed and people may return or switch to email. Treat it as a diagnostic, never an exact abandonment count.

These events include the form name and existing page attribution, with no field content.
