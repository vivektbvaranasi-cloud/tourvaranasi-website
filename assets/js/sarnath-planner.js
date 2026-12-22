(() => {
  'use strict';
  const box = document.getElementById('tv-sarnath');
  if (!box) return;
  const field = key => box.querySelector('#sp-' + key);
  const areas = {
    assi: [40,60,'Allow extra time to walk up from Assi Ghat to the street where your car can meet you.'],
    cantt: [30,45,'If your hotel has direct road access, ask to meet the driver at reception.'],
    old: [35,60,'Confirm a meeting point with your hotel. A walk or boat transfer may be needed to reach the car.']
  };
  const minimum = box.dataset.minimum;
  const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date());
  const niceDate = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',weekday:'short',timeZone:'UTC'});
  const time = t => ((Math.floor(t/60)%12)||12) + ':' + String(t%60).padStart(2,'0') + (t<720?' am':' pm');
  for (let m=510; m<=780; m+=30) field('start').add(new Option(time(m),m));
  field('start').value = '540';
  for (let m=720; m<=1170; m+=30) field('limit').add(new Option(time(m),m));
  for(let n=1; n<=12; n++) field('party').add(new Option(n===12?'12 or more':n,n));
  field('party').value='2';
  field('day').min=today;
  function update() {
    const [lo,hi,meet] = areas[field('area').value];
    const area=field('area').selectedOptions[0].textContent;
    const start=Number(field('start').value), deadline=Number(field('limit').value);
    const min=start+150+2*lo, max=start+150+2*hi;
    const raw=field('day').value, date=raw ? new Date(raw+'T00:00:00Z') : null;
    const invalid=!field('day').validity.valid || (raw && (raw<today || !Number.isFinite(+date)));
    const day=invalid?'Date to confirm':date?niceDate.format(date):'Date flexible';
    const fri=!invalid && date && date.getUTCDay()===5;
    const n=Number(field('party').value);
    const group=field('party').selectedOptions[0].textContent + (n===1?' guest':' guests');
    field('time').textContent=time(min)+' – '+time(max);
    field('range').textContent=lo+'–'+hi+' min each way by car · Local time in India';
    field('meet').textContent=meet;
    field('museum').textContent=invalid?'Please choose today or a future date.':fri?'The museum is closed on Friday. Spend longer at Dhamek Stupa and the ruins, or ask for a different day.':date?'Plan for the stupa, ruins and museum. Confirm opening hours before you go.':'The museum closes on Fridays. Choose a date to check your visit.';
    field('museum').classList.toggle('sp-warn',!!(invalid||fri));
    const note=field('fit');
    note.hidden=!deadline;
    note.classList.toggle('sp-warn',!!deadline && deadline<max+30);
    note.textContent=!deadline?'':deadline<min?'Even the earliest estimate is after your deadline. Try an earlier start or a shorter visit.':deadline<max?'Traffic could put you past your deadline. Try an earlier pickup.':deadline<max+30?'The margin is tight. An earlier pickup leaves more room for traffic.':'About '+(deadline-max)+' min to spare after the later estimate. Allow separate time for onward travel.';
    field('quote').textContent=n>2?'Request a group quote':n===1?'From '+minimum+' · minimum for two':'From '+minimum+' for two';
    field('inclusions').textContent=n>2?'Published starting price for two is '+minimum+' with GST. We’ll confirm the vehicle and price for your group.':'Private sedan, guide, listed entry fees and GST. Final price depends on your date and requirements.';
    const msg=['Hello Tour Varanasi, please check a private half-day Sarnath tour for '+group+'.',day+'. Pickup near '+area+' at '+time(start)+'.',deadline?'We need to return to the pickup point by '+time(deadline)+'.':'Our return time is flexible.',fri?'Please suggest the Friday route without the museum.':'','Please confirm the pickup point, return time and total price with GST.'].filter(Boolean).join('\n');
    field('message').textContent=msg;
    const send=field('send');
    if(invalid) {
      send.removeAttribute('href');
      send.setAttribute('aria-disabled','true');
    } else {
      send.removeAttribute('aria-disabled');
      send.href='mailto:tours@tourvaranasi.com?subject=Sarnath%20pickup%20enquiry&body='+encodeURIComponent(msg);
    }
  }
  box.addEventListener('input',update);
  box.addEventListener('change',update);
  window.addEventListener('pageshow',update);
  update();
  box.hidden = false;
})();
