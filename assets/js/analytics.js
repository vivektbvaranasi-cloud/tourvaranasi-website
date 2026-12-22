(function () {
  'use strict';
  if (window.TVAnalytics) return;
  const config = window.TV_ANALYTICS_CONFIG || {};
  const measurementId = /^G-[A-Z0-9]+$/.test(config.measurementId || '') ? config.measurementId : '';
  const CONSENT_KEY = 'tv.analytics-consent.v1';
  const SESSION_KEY = 'tv.enquiry-source.v1';
  const FORM_NAMES = new Set(['one-day-tour-enquiry', 'journey-enquiry', 'plan-my-journey', 'destination-enquiry', 'sacred-tour-enquiry', 'service-standards-enquiry']);
  // Generated at build time. Unknown paths can contain private data, especially on 404s.
  const PUBLIC_PATHS = new Set(/* TV_PUBLIC_PATHS */ []);
  const currentPage = path(window.location.pathname);
  let enabled = false;
  let consent = '';
  let context;
  function read(storage, key) { try { return window[storage].getItem(key); } catch (_) { return null; } }
  function write(storage, key, value) { try { window[storage].setItem(key, value); } catch (_) {} }
  function path(value) {
    if (typeof value !== 'string' || !value) return '';
    try {
      const url = new URL(value, window.location.origin);
      if (url.origin !== window.location.origin || url.username || url.password) return '';
      const route = url.pathname.replace(/\/index\.html$/, '/').replace(/\/?$/, '/');
      return PUBLIC_PATHS.has(route) ? route : '';
    } catch (_) { return ''; }
  }
  function guide(value) {
    const route = path(value);
    return /^\/(?:blogs\/post|travel-guide)\/[^/]+\/$/.test(route) ? route : '';
  }
  function domain(value) { try { return new URL(value).hostname; } catch (_) { return ''; } }
  function campaign(value) { return /^[a-zA-Z0-9 _.-]{1,100}$/.test(value || '') ? value : ''; }
  function whatsappSource() {
    if (context.utm_source === 'chatgpt' && context.utm_medium === 'referral' && context.utm_campaign === 'business_agent') return 'Tour Varanasi on ChatGPT';
    if (context.utm_source === 'itinerary_pdf' && context.utm_campaign === 'city_brochures') return 'Tour Varanasi itinerary PDF';
    return '';
  }
  const assistantHosts = new Map([
    ['chatgpt.com','chatgpt'], ['www.chatgpt.com','chatgpt'], ['chat.openai.com','chatgpt'],
    ['gemini.google.com','gemini'], ['perplexity.ai','perplexity'], ['www.perplexity.ai','perplexity'],
    ['claude.ai','claude'], ['copilot.microsoft.com','copilot']
  ]);
  const assistantLabels = new Map([
    ['chatgpt','ChatGPT'], ['gemini','Gemini'], ['perplexity','Perplexity'],
    ['claude','Claude'], ['copilot','Microsoft Copilot']
  ]);
  const assistantSources = new Map(assistantHosts);
  for (const key of assistantLabels.keys()) assistantSources.set(key,key);
  const emails = new WeakMap();
  function getContext(restored) {
    const now = Date.now();
    let saved;
    try { saved = JSON.parse(read('sessionStorage', SESSION_KEY) || 'null'); } catch (_) {}
    const params = new URLSearchParams(window.location.search);
    const source = campaign(params.get('utm_source')), medium = campaign(params.get('utm_medium')), name = campaign(params.get('utm_campaign'));
    const newCampaign = source && saved && (source !== saved.utm_source || medium !== saved.utm_medium || name !== saved.utm_campaign);
    const host = domain(document.referrer);
    // A fresh external visit can replace a previous AI referral in the same tab.
    const external = host && host !== new URL(window.location.origin).hostname && host !== 'tourvaranasi.com';
    const changedReferrer = !restored && saved && external && host !== saved.referring_domain &&
      (!saved.referring_domain || saved.referring_domain === domain('https://' + saved.referring_domain));
    if (changedReferrer || !saved || !Number.isFinite(saved.updated) || now - saved.updated > 30 * 60 * 1000 || newCampaign) {
      // A fresh tab or blocked storage can still have an immediate same-site referrer.
      const from = !saved && !source ? guide(document.referrer) : '';
      saved = { landing_page: currentPage, referring_domain: domain(document.referrer),
        utm_source: source, utm_medium: medium, utm_campaign: name, previous_page: '', referring_guide: from };
    } else {
      saved.previous_page = path(saved.last_page !== currentPage ? saved.last_page : saved.previous_page);
    }
    saved.referring_guide = guide(currentPage) || guide(saved.referring_guide) || guide(saved.previous_page);
    saved.updated = now;
    saved.last_page = currentPage;
    write('sessionStorage', SESSION_KEY, JSON.stringify(saved));
    return saved;
  }
  function attribution() {
    const host = context.referring_domain;
    return {
      ai_referral: assistantReferral(),
      source_page: currentPage,
      landing_page: path(context.landing_page),
      enquiry_origin_page: currentPage === '/plan-my-journey/' ? path(context.previous_page) || path(context.landing_page) : currentPage,
      referring_guide: context.referring_guide,
      referring_domain: typeof host === 'string' && host === domain('https://' + host) ? host : '',
      utm_source: campaign(context.utm_source), utm_medium: campaign(context.utm_medium), utm_campaign: campaign(context.utm_campaign)
    };
  }
  function activate() {
    if (!currentPage || enabled || !measurementId || consent !== 'granted') return;
    enabled = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: window.location.origin + currentPage,
      page_referrer: domain(document.referrer) ? 'https://' + domain(document.referrer) + '/' : ''
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.appendChild(script);
    emit('page_view');
  }
  // Exact matches only. Ordinary Google traffic does not identify Gemini.
  function assistantReferral() {
    return assistantSources.get(campaign(context.utm_source).toLowerCase()) ||
      assistantHosts.get(context.referring_domain) || '';
  }
  function labelEmail(link, url) {
    const last = emails.get(link);
    const original = last && last.href === link.href ? last.original : url.href;
    const label = assistantLabels.get(assistantReferral());
    if (!label) {
      if (last && last.href === link.href) link.href = original;
      emails.delete(link);
      return;
    }
    // Preserve the planner's wording, encoded spaces, subject and any other headers.
    const mail = new URL(original);
    const note = encodeURIComponent('Found via: ' + label);
    if (/[?&]body=/i.test(mail.search)) {
      mail.search = mail.search.replace(/([?&]body=)([^&]*)/i, (_,key,body) =>
        key + body + (body ? '%0D%0A%0D%0A' : '') + note);
    } else {
      mail.search += (mail.search ? '&' : '?') + 'body=' + note;
    }
    link.href = mail.href;
    emails.set(link, { original, href: link.href });
  }
  function emit(name, details) {
    // Never pass form answers, contact information or full query strings to GA.
    if (!enabled || consent !== 'granted') return;
    window.gtag('event', name, Object.assign({
      send_to: measurementId, transport_type: 'beacon', page_path: currentPage,
      page_location: window.location.origin + currentPage
    }, attribution(), details || {}));
  }
  function consentControls() {
    if (!measurementId) return;
    const panel = document.createElement('aside');
    panel.setAttribute('aria-label', 'Analytics preferences');
    panel.style.cssText = 'position:fixed;bottom:80px;left:16px;right:16px;max-width:460px;z-index:200;background:#fff;color:#222;padding:20px;border:1px solid #999;box-shadow:0 4px 20px #0002;font:16px/1.5 Arial,sans-serif;';
    const message = document.createElement('p');
    message.textContent = 'May we use Google Analytics to understand page visits, brochure requests and enquiry actions? This is optional. We keep contact details and form answers out of Google Analytics.';
    panel.appendChild(message);
    function choice(label, value) {
      const button = document.createElement('button');
      button.type = 'button'; button.textContent = label;
      button.style.cssText = 'margin:4px;padding:10px 14px;font:inherit;cursor:pointer;';
      button.addEventListener('click', function () {
        consent = value; write('localStorage', CONSENT_KEY, value);
        panel.hidden = true;
        if (value === 'granted') activate();
        else if (enabled) { window['ga-disable-' + measurementId] = true; window.location.reload(); }
      });
      panel.appendChild(button);
    }
    choice('Allow analytics', 'granted'); choice('Decline analytics', 'denied');
    const privacy = document.createElement('a'); privacy.href = '/privacy-policy/'; privacy.textContent = 'Privacy policy';
    privacy.style.cssText = 'display:block;margin-top:10px;'; panel.appendChild(privacy);
    // Keep the choice available in the footer without interrupting a visit.
    // Until a visitor chooses Allow, Google Analytics remains inactive.
    panel.hidden = true;
    document.body.appendChild(panel);
    const settings = document.createElement('button');
    settings.type = 'button'; settings.textContent = 'Analytics preferences';
    settings.style.cssText = 'display:block;margin:16px auto;padding:8px;font:14px Arial,sans-serif;';
    settings.addEventListener('click', function () { panel.hidden = false; panel.querySelector('button').focus(); });
    (document.querySelector('footer') || document.body).appendChild(settings);
  }
  function fillSource(form) {
    const values = attribution();
    Object.keys(values).forEach(function (key) {
      let input = form.querySelector('input[name="' + key + '"]');
      if (!input) { input = document.createElement('input'); input.type = 'hidden'; input.name = key; form.appendChild(input); }
      input.value = values[key];
    });
  }
  function locationOf(link) {
    if (link.closest('[data-enquiry-location="tour-builder"]')) return 'tour_builder';
    if (link.closest('[data-enquiry-location="december-itinerary"]')) return 'december_itinerary';
    if (link.closest('.tv-email-float, .tv-whatsapp-float')) return 'floating_button';
    if (link.closest('footer, .tv-footer, .tvf-footer')) return 'footer';
    if (link.closest('.tv-top-contact-bar, .topbar')) return 'top_bar';
    if (link.closest('.hero, .page-hero, .journey-hero, .pmj-hero, .lang-hero')) return 'hero';
    return 'page_content';
  }
  function status(form, text) {
    let message = form.querySelector('[data-tv-form-status]');
    if (!message) {
      message = document.createElement('p'); message.setAttribute('data-tv-form-status', '');
      message.setAttribute('role', 'status'); message.setAttribute('aria-live', 'polite');
      message.style.gridColumn = '1 / -1'; form.appendChild(message);
    }
    message.textContent = text;
    return message;
  }
  const pending = new WeakSet();
  const completed = new WeakSet();
  // A single contact field keeps quick enquiries short; retain the delivery fields.
  function prepareQuickContact(form) {
    if (form.dataset.pageEnquiry !== 'true') return true;
    const input = form.elements.namedItem('contact');
    const value = input.value.trim();
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    const phone = /^[+\d\s().-]+$/.test(value) && value.replace(/\D/g, '').length >= 7 && value.replace(/\D/g, '').length <= 15;
    input.setCustomValidity(email || phone ? '' : 'Please enter an email address or a WhatsApp number with country code.');
    form.elements.namedItem('email').value = email ? value : '';
    form.elements.namedItem('phone').value = phone ? value : '';
    return email || phone;
  }
  // Record milestones only. Never pass field names, contact details or values.
  const started = new Set();
  const invalid = new WeakSet();
  function milestone(form, name) {
    try { emit(name, { form_name: form.getAttribute('name') }); } catch (_) {}
  }
  function start(event) {
    const field = event.target;
    const form = field.form;
    if (!form || !FORM_NAMES.has(form.getAttribute('name')) || field.type === 'hidden' ||
        field.name === 'company-website' || completed.has(form) || started.has(form)) return;
    started.add(form);
    milestone(form, 'enquiry_start');
  }
  document.addEventListener('change', start);
  document.addEventListener('invalid', function (event) {
    const form = event.target.form;
    if (started.has(form) && !invalid.has(form)) {
      invalid.add(form);
      milestone(form, 'enquiry_invalid');
    }
  }, true);
  window.addEventListener('pagehide', function (event) {
    if (event.persisted) return;
    started.forEach(function (form) {
      if (!pending.has(form) && !completed.has(form)) milestone(form, 'enquiry_exit');
    });
    started.clear();
  });
  document.addEventListener('input', function (event) {
    start(event);
    if (event.target.name === 'contact' && event.target.form?.dataset.pageEnquiry === 'true') prepareQuickContact(event.target.form);
  });
  async function submit(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !FORM_NAMES.has(form.getAttribute('name')) || event.defaultPrevented) return;
    event.preventDefault();
    prepareQuickContact(form);
    if (pending.has(form) || completed.has(form) || !form.reportValidity()) return;
    const honeypot = form.querySelector('[name="company-website"]');
    if (honeypot && honeypot.value) return;
    fillSource(form);
    const data = new FormData(form);
    data.set('form-name', form.getAttribute('name'));
    const buttons = Array.from(form.querySelectorAll('button[type="submit"], input[type="submit"]'));
    pending.add(form); buttons.forEach(b => { b.disabled = true; });
    status(form, 'Sending your enquiry…');
    let accepted = false;
    try {
      const response = await window.fetch('/', {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(data).toString()
      });
      if (!response.ok) throw new Error('Form service rejected the submission');
      accepted = true; completed.add(form);
      status(form, 'Your enquiry has been sent. Thank you.');
      try { emit('generate_lead', { form_name: form.getAttribute('name'), lead_method: 'website_form' }); } catch (_) {}
      // No conversion on thank-you page load: direct visits and refreshes cannot count again.
      window.location.assign('/thank-you/');
    } catch (_) {
      if (!accepted) {
        milestone(form, 'enquiry_error');
        const message = status(form, 'We could not confirm delivery. Please retry or copy your request into an email to ');
        const link = document.createElement('a');
        link.href = 'mailto:tours@tourvaranasi.com?subject=Varanasi%20trip%20enquiry';
        link.textContent = 'tours@tourvaranasi.com';
        message.appendChild(link);
      }
    } finally {
      pending.delete(form);
      if (!accepted) buttons.forEach(b => { b.disabled = false; });
    }
  }
  function refreshSources(restored = false) {
    context = getContext(restored);
    document.querySelectorAll('form').forEach(function (form) {
      const name = form.getAttribute('name');
      if (FORM_NAMES.has(name) || name === 'itinerary-downloads') fillSource(form);
    });
  }
  function init() {
    refreshSources();
    // A back/forward cache restore bypasses DOMContentLoaded.
    window.addEventListener('pageshow', event => {
      if (!event.persisted) return;
      refreshSources(true);
      // A choice made on another page also applies to a cached document.
      const choice = read('localStorage', CONSENT_KEY) || '';
      if (choice === consent) return;
      consent = choice;
      if (consent === 'granted') activate();
      else if (enabled) { window['ga-disable-' + measurementId] = true; window.location.reload(); }
    });
    consent = read('localStorage', CONSENT_KEY) || '';
    consentControls(); activate();
    document.addEventListener('tv:brochure-accepted', function (event) {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || form.getAttribute('name') !== 'itinerary-downloads') return;
      const city = form.dataset.brochureRequest;
      const days = Number(form.dataset.durationDays);
      if (['Varanasi', 'Ayodhya', 'Lucknow'].includes(city) && [1, 2, 3].includes(days)) {
        emit('brochure_request', { tour_city: city, duration_days: days });
      }
    });
    const drafts = new WeakMap();
    document.addEventListener('click', function (event) {
      const link = event.target.closest && event.target.closest('a');
      if (!link) return;
      let url;
      try { url = new URL(link.href, window.location.origin); } catch (_) { return; }
      if (url.protocol === 'mailto:' && url.pathname.toLowerCase() === 'tours@tourvaranasi.com') {
        labelEmail(link, url);
        emit('email_click', { link_location: locationOf(link), contact_method: 'email' });
        return;
      }
      if (url.hostname === 'wa.me' && url.pathname === '/917457905011') {
        // Include only the public page path, never URL query parameters or form values.
        const last = drafts.get(link);
        const base = (last && last.href === link.href ? last.base : url.searchParams.get('text'))
          || 'Hello Tour Varanasi, please help me plan my journey.';
        if (currentPage && !base.includes('\nPage: ')) {
          const label = whatsappSource();
          const from = context.referring_guide;
          const message = base + '\nPage: ' + window.location.origin + currentPage
            + (from && from !== currentPage ? '\nGuide: ' + from : '');
          url.searchParams.set('text', label ? message + '\nFound via: ' + label : message);
          link.href = url.href;
          drafts.set(link, { href: link.href, base });
        }
        emit('whatsapp_click', { link_location: locationOf(link), contact_method: 'whatsapp' });
      }
    });
    document.addEventListener('submit', submit);
  }
  window.TVAnalytics = { version: '1', status: function () { return { configured: !!measurementId, enabled: enabled && consent === 'granted' }; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
