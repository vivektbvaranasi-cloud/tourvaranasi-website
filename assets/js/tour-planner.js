(() => {
  'use strict';
  const root = document.getElementById('build-your-tour');
  if (!root) return;
  const field = key => root.querySelector('#bp-' + key);
  const money = n => '₹' + n.toLocaleString('en-IN');
  const format = new Intl.DateTimeFormat('en-GB', {weekday:'short', day:'numeric', month:'short', year:'numeric', timeZone:'UTC'});
  const today = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Kolkata'}).format(new Date());
  const radios = Array.from(root.querySelectorAll('input[name="bp-length"]'));
  const initial = new URLSearchParams(location.search).get('days');
  const requested = radios.find(radio => radio.value === initial);
  if (requested) requested.checked = true;
  field('start').min = today;
  field('start').max = '9999-12-29';
  const pdf = field('pdf'), send = field('enquire');
  const form = field('request');
  let busy = false;
  let acceptedRequest;


  function itinerary(length, focus, friday) {
    const priority = {
      classic: 'Follow the lanes to Kashi Vishwanath and visit selected city temples after breakfast.',
      temple: 'Allow more time for Kashi Vishwanath darshan. Keep the other temple visits flexible around queues.',
      walk: 'Walk towards Kashi Vishwanath via the markets around Chowk. Leave time to explore the local craft shops.',
      slow: 'Keep the walk towards Kashi Vishwanath short, with a rest after breakfast. Expect steps and some walking.'
    }[focus];
    const sarnath = friday ? 'See Dhamek Stupa and the ruins. The museum is closed on Fridays.'
      : 'Explore Dhamek Stupa, the ruins and, if open, the archaeological museum.';
    if (length === 1) return [{
      heading:'Dawn on the Ganga to evening Aarti',
      text:'Start with a sunrise boat ride. ' + priority + ' Continue to Sarnath if time permits. Return for Ganga Aarti from reserved chairs at Dashashwamedh Ghat.'
    }];
    const arrival = {heading:'Arrival and evening Ganga Aarti',
      text:'Transfer to your hotel and settle in. ' + (focus === 'slow' ? 'Allow extra time to reach the river on foot.' : 'Walk the bazaar lanes with your guide.') + ' Watch Aarti from reserved chairs at Dashashwamedh Ghat.'};
    const morning = 'Take a private sunrise boat ride. ' + priority;
    if (length === 2) return [arrival, {
      heading:'Sunrise, Kashi Vishwanath and Sarnath',
      text:morning + ' Visit Sarnath if your departure allows, then transfer to the airport or station.'
    }];
    return [arrival, {heading:'The river and the old city', text:morning + ' Keep the afternoon flexible for a break or an extra experience.'},
      {heading:'A morning at Sarnath', text:sarnath + ' Leave time for your luggage and onward transfer.'}];
  }

  function refresh() {
    const option = radios.find(radio => radio.checked);
    radios.forEach(radio => radio.closest('.bp-option').classList.toggle('bp-active', radio === option));
    const length = Number(option.value);
    const start = field('start'), raw = start.value;
    const n = field('guests').valueAsNumber;
    const badDate = !start.validity.valid || (raw && (raw < today || raw > start.max || !Number.isFinite(Date.parse(raw))));
    const badCount = !field('guests').validity.valid || !Number.isSafeInteger(n) || n < 1;
    const error = badDate ? 'Please choose today or a future start date.' : badCount ? 'Enter a whole number of adults from 1 to 999.' : '';
    start.setAttribute('aria-invalid', String(!!badDate));
    field('guests').setAttribute('aria-invalid', String(badCount));
    field('error').textContent = error;
    field('status').textContent = '';
    pdf.disabled = !!error || busy;
    const date = raw && !badDate ? new Date(raw + 'T00:00:00Z') : null;
    const dayDate = i => date && new Date(date.getTime() + 86400000 * i);
    const friday = !!date && dayDate(length - 1).getUTCDay() === 5;
    const focus = field('focus');
    const days = itinerary(length, focus.value, friday);
    const extra = field('extra').selectedOptions[0].dataset;
    const extraTitle = extra.title || '';
    const hotel = field('hotel').checked;
    const museum = friday ? 'Your Sarnath visit falls on a Friday. The museum is closed. Plan for the stupa and ruins instead.'
      : date ? '' : 'The Sarnath museum closes on Fridays.';
    const timing = !extraTitle ? '' : length === 1 ? 'This full day needs extra time or a shorter route to fit your experience.'
      : 'We’ll check availability and fit the extra experience around your arrival and departure.';
    field('conditions').textContent = [museum, timing].filter(Boolean).join(' ');
    field('heading').textContent = 'Your ' + length + '-day route';
    const list = field('days');
    list.replaceChildren();
    days.forEach((day, index) => {
      const li = document.createElement('li');
      const label = document.createElement('span'), title = document.createElement('strong');
      label.textContent = 'Day ' + (index + 1) + (date ? ' · ' + format.format(dayDate(index)) : '');
      title.textContent = day.heading;
      li.append(label, title, day.text);
      list.append(li);
    });
    if (error) {
      field('total').textContent = field('maths').textContent = '';
      send.removeAttribute('href');
      send.setAttribute('aria-disabled', 'true');
      return null;
    }

    const billed = Math.max(2, n);
    const adults = n + (n === 1 ? ' adult' : ' adults');
    const base = Number(option.dataset.price);
    const session = extra.unit === 'session';
    const supplement = Number(extra.price || 0) * (session ? 1 : billed);
    const total = base * billed + supplement;
    const line = money(base) + ' × ' + billed + (n === 1 ? ' (minimum for two)' : '') +
      (extraTitle ? ' + ' + money(supplement) + ' for ' + extraTitle + (session ? ' (one session)' : '') : '');
    const estimate = 'From ' + money(total) + ' including GST';
    field('total').textContent = estimate;
    field('maths').textContent = line;
    const when = date ? format.format(date) : 'Flexible dates';
    const draft = [
      'Hello Tour Varanasi, please check a private ' + length + '-day Varanasi tour for ' + adults + '.',
      'Start: ' + when + '. Priority: ' + focus.selectedOptions[0].textContent + '.',
      extraTitle ? 'Please include ' + extraTitle + ' if available.' : '',
      hotel ? 'Please also quote hotels separately.' : '',
      friday ? 'Please plan Sarnath around the Friday museum closure.' : '',
      'Indicative total from the planner: ' + money(total) + ' including GST, excluding hotels.',
      'Please confirm the route, availability and final price.'
    ].filter(Boolean).join('\n');
    send.removeAttribute('aria-disabled');
    send.href = 'mailto:tours@tourvaranasi.com?subject=' + encodeURIComponent('Tour enquiry | ' + length + '-day Varanasi plan') + '&body=' + encodeURIComponent(draft.replaceAll('\n', '\r\n'));
    return {
      title:['One day in Varanasi', 'Two days in Varanasi', 'Three days in Varanasi'][length - 1],
      subtitle:when + '  ·  ' + adults + '  ·  Private tour', days, price:estimate,
      notes:[line + '.', 'Includes private car, guide, sunrise boat, listed entry fees and reserved Aarti chairs.',
        hotel ? 'Hotel quote requested separately. Meals and transfers for extras are additional.' : 'Hotels, meals and transfers for extras are separate.',
        length === 3 && friday ? '' : museum, timing, 'Estimate only. Confirm dates, access, river conditions and final price with Tour Varanasi.'].filter(Boolean),
      url:'https://www.tourvaranasi.com' + option.dataset.url
    };
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || !form.reportValidity() || form.elements.website.value) return;
    const plan = refresh();
    if (!plan) return;
    busy = pdf.disabled = true;
    pdf.textContent = 'Preparing…';
    const guestName = field('name').value.trim();
    form.dataset.durationDays = String(plan.days.length);
    form.elements.itinerary.value = 'Personalised ' + plan.days.length + '-day Varanasi itinerary · ' + plan.subtitle;
    const body = new URLSearchParams(new FormData(form)).toString();
    try {
      if (body !== acceptedRequest) {
        const response = await fetch('/', {
          method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body,
        });
        if (!response.ok) throw new Error('Submission failed');
        acceptedRequest = body;
        form.dispatchEvent(new Event('tv:brochure-accepted', { bubbles: true }));
      }
      // This field is never part of a form submission, URL, message or analytics event.
      await window.TVItineraryPDF.download({...plan, name:guestName});
    } catch {
      field('status').textContent = 'We could not create your PDF. Try again or request your itinerary by email.';
    } finally {
      busy = false;
      pdf.disabled = !send.hasAttribute('href');
      pdf.textContent = 'Download PDF ↓';
    }
  });
  function onEdit(event) {
    if (!form.contains(event.target)) refresh();
  }
  root.addEventListener('input', onEdit);
  root.addEventListener('change', onEdit);
  window.addEventListener('pageshow', refresh);
  refresh();
  field('tools').hidden = false;
  root.classList.add('bp-ready');
})();
