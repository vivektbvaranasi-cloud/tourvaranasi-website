import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';

const source = fs.readFileSync(new URL('../assets/js/analytics.js', import.meta.url), 'utf8');
const brochureScript = fs.readFileSync(new URL('../assets/js/itinerary-download.js', import.meta.url), 'utf8');
class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.attrs = {}; this.dataset = {}; this.style = {}; this.listeners = {}; this.value = ''; }
  setAttribute(k,v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k]; }
  appendChild(e) { this.children.push(e); return e; }
  addEventListener(k,fn) { this.listeners[k] = fn; }
  querySelector(selector) {
    const name = selector.match(/name="([^"]+)"/)?.[1];
    return this.children.find(e => name ? e.name === name : selector.includes('data-tv-form-status') ? 'data-tv-form-status' in e.attrs : e.tag === selector) || null;
  }
  querySelectorAll() { return this.children.filter(e => e.type === 'submit'); }
  focus() {}
}
class Form extends Element {
  constructor() { super('form'); this.attrs.name = 'journey-enquiry'; this.valid = true; const b = new Element('button'); b.type = 'submit'; this.appendChild(b); }
  reportValidity() { return this.valid; }
}
const storage = initial => ({ values: {...initial}, getItem(k) { return this.values[k] ?? null; }, setItem(k,v) { this.values[k] = v; } });
function setup({id='G-TEST123', consent='granted', pathname='/tours/varanasi/', search='', formName='journey-enquiry', session=storage(), blocked=false, fetchImpl=async()=>({ok:true})}={}) {
  const form = new Form(), calls = [], redirects = [], listeners = {};
  form.attrs.name = formName;
  const document = { readyState:'complete', referrer:'https://example.com/?private=secret', head:new Element('head'), body:new Element('body'), createElement:t=>new Element(t), querySelector:()=>null, querySelectorAll:()=>[form], addEventListener:(k,fn)=>{listeners[k]=fn;} };
  const window = { TV_ANALYTICS_CONFIG:{measurementId:id}, location:{origin:'https://www.tourvaranasi.com',pathname,search,assign:p=>redirects.push(p),reload(){}}, localStorage:storage({'tv.analytics-consent.v1':consent}), sessionStorage:session, fetch:async(...args)=>{calls.push(args);return fetchImpl(...args);} };
  if (blocked) for (const key of ['localStorage','sessionStorage']) Object.defineProperty(window,key,{get(){throw Error('blocked');}});
  class FormData extends Map { constructor(f){super(f.children.filter(e=>e.name).map(e=>[e.name,e.value]));} }
  vm.runInNewContext(source,{window,document,URL,URLSearchParams,HTMLFormElement:Form,FormData,Date,Set,WeakSet});
  const submit = () => listeners.submit({target:form,defaultPrevented:false,preventDefault(){}});
  const events = () => (window.dataLayer || []).filter(x=>x[0]==='event').map(x=>({name:x[1],data:x[2]}));
  return {window,document,form,calls,redirects,listeners,submit,events};
}
test('accepted submission counts once, includes source, and redirects',async()=>{
  const x=setup(); await x.submit(); await x.submit();
  assert.equal(x.calls.length,1); assert.equal(x.events().filter(e=>e.name==='generate_lead').length,1);
  assert.deepEqual(x.redirects,['/thank-you/']);
  assert.equal(new URLSearchParams(x.calls[0][1].body).get('source_page'),'/tours/varanasi/');
  assert.ok(!JSON.stringify(x.events()).includes('private=secret'));
});
test('HTTP and network failures retain form and never count a lead',async()=>{
  for (const fetchImpl of [async()=>({ok:false}),async()=>{throw Error('offline');}]) {
    const x=setup({fetchImpl}); await x.submit();
    assert.equal(x.events().filter(e=>e.name==='generate_lead').length,0); assert.equal(x.redirects.length,0);
    assert.equal(x.form.children[0].disabled,false); assert.match(x.form.querySelector('[data-tv-form-status]').textContent,/could not confirm/);
  }
});
test('invalid forms and honeypots do not submit',async()=>{
  const x=setup(); x.form.valid=false; await x.submit(); assert.equal(x.calls.length,0);
  x.form.valid=true; const trap=new Element('input'); trap.name='company-website'; trap.value='bot';x.form.appendChild(trap);
  await x.submit(); assert.equal(x.calls.length,0);
});
test('pending double submissions create one request',async()=>{
  let resolve; const x=setup({fetchImpl:()=>new Promise(r=>{resolve=r;})});
  const pending=x.submit(); await x.submit(); assert.equal(x.calls.length,1); resolve({ok:true}); await pending;
});
test('WhatsApp is a click only and carries a query-free source',()=>{
  const x=setup({search:'?email=private@example.com'});
  const link={href:'https://wa.me/917457905011?text=Hello',closest:s=>s==='a'?link:null};
  x.listeners.click({target:link}); x.listeners.click({target:link});
  assert.equal(x.events().filter(e=>e.name==='whatsapp_click').length,2);
  assert.equal(x.events().filter(e=>e.name==='generate_lead').length,0);
  const message=new URL(link.href).searchParams.get('text'); assert.equal(message.split('Page:').length,2); assert.ok(!message.includes('email='));
});
test('WhatsApp suggests only recognised campaign labels after visitors navigate',()=>{
  const session=storage();
  for (const [search, label] of [
    ['?utm_source=chatgpt&utm_medium=referral&utm_campaign=business_agent','Tour Varanasi on ChatGPT'],
    ['?utm_source=itinerary_pdf&utm_campaign=city_brochures','Tour Varanasi itinerary PDF'],
    ['?utm_source=chatgpt&utm_medium=other&utm_campaign=business_agent',''],
    ['?utm_source=private_guest&utm_campaign=marketing','']
  ]) {
    setup({session, search, pathname:'/guides/'});
    const x=setup({session, pathname:'/tours/', consent:'denied'});
    const link={href:'https://wa.me/917457905011?text=Hi',closest:s=>s==='a'?link:null};
    x.listeners.click({target:link}); x.listeners.click({target:link});
    const expected='Hi\nPage: https://www.tourvaranasi.com/tours/'+(label?'\nFound via: '+label:'');
    assert.equal(new URL(link.href).searchParams.get('text'),expected);
    assert.equal(x.events().length,0);
  }
});
test('brochure requests retain attribution and only consented acceptances count',async()=>{
  const pathname='/tours/lucknow-tour-in-two-days/';
  for (const consent of ['granted','denied','']) {
    const session=storage();
    setup({session, consent, pathname:'/tours/', search:'?utm_source=chatgpt'});
    const x=setup({session, consent, pathname, formName:'itinerary-downloads'});
    x.form.dataset.brochureRequest='Lucknow';
    x.form.dataset.durationDays='2';
    assert.equal(x.form.querySelector('[name="landing_page"]').value,'/tours/');
    assert.equal(x.form.querySelector('[name="source_page"]').value,pathname);
    assert.equal(x.form.querySelector('[name="utm_source"]').value,'chatgpt');
    await x.submit();
    assert.equal(x.calls.length,0);
    assert.ok(!x.events().some(event=>event.name==='brochure_request'));
    x.listeners['tv:brochure-accepted']({target:x.form});
    const requests=x.events().filter(event=>event.name==='brochure_request');
    assert.equal(requests.length,consent==='granted'?1:0);
    if (requests.length) {
      assert.equal(requests[0].data.tour_city,'Lucknow');
      assert.equal(requests[0].data.duration_days,2);
    }
    assert.ok(!x.events().some(event=>event.name==='generate_lead'));
  }
});
test('a PDF retry unlocks the download and counts only the successful request',async()=>{
  const x=setup({pathname:'/tours/ayodhya-tour-in-one-day/',formName:'itinerary-downloads'});
  const {form}=x;
  form.dataset.brochureRequest='Ayodhya';
  form.dataset.durationDays='1';
  form.elements={website:{value:''}};
  const button=form.children[0], status={}, result={hidden:true};
  let downloads=0, online=false;
  const download={focus(){},click(){downloads++;}};
  result.querySelector=()=>download;
  form.parentElement={querySelector:selector=>selector.includes('status')?status:result};
  form.querySelector=()=>button;
  form.dispatchEvent=event=>x.listeners[event.type]({target:form});
  const params=new URLSearchParams({email:'private@example.com',itinerary:'1-day Ayodhya itinerary'});
  vm.runInNewContext(brochureScript,{
    document:{querySelector:()=>form}, Event, URLSearchParams,
    FormData:class { constructor(){return params;} },
    fetch:async()=>({ok:online})
  });
  const send=()=>form.listeners.submit({preventDefault(){}});
  await send();
  assert.equal(result.hidden,true);
  assert.equal(x.events().filter(event=>event.name==='brochure_request').length,0);
  online=true;
  await send(); await send(); download.click();
  assert.equal(form.hidden,true); assert.equal(result.hidden,false); assert.equal(downloads,2);
  assert.equal(x.events().filter(event=>event.name==='brochure_request').length,1);
  assert.ok(!JSON.stringify(x.events()).includes('private@example.com'));
});
test('the December itinerary link records its placement and source page',()=>{
  const pathname='/blogs/post/varanasi-in-december/';
  const x=setup({pathname});
  const link={href:'https://wa.me/917457905011',closest:s=>s==='a'||s==='[data-enquiry-location="december-itinerary"]'?link:null};
  x.listeners.click({target:link});
  const clicks=x.events().filter(e=>e.name==='whatsapp_click');
  assert.equal(clicks.length,1);
  assert.equal(clicks[0].data.source_page,pathname);
  assert.equal(clicks[0].data.link_location,'december_itinerary');
});
test('thank-you visits cannot produce leads',()=>{
  const x=setup({pathname:'/thank-you/'}); assert.deepEqual(Array.from(x.events(),e=>e.name),['page_view']);
});
test('missing ID, denied consent and blocked storage do not load Google; forms still work',async()=>{
  for(const options of [{id:''},{consent:'denied'},{blocked:true}]) {
    const x=setup(options); assert.equal(x.document.head.children.length,0); await x.submit();
    assert.equal(x.events().length,0); assert.deepEqual(x.redirects,['/thank-you/']);
  }
});
test('new visitors see no analytics prompt or Google request until they open preferences',()=>{
  const x=setup({consent:''});
  assert.equal(x.document.head.children.length,0);
  const panel=x.document.body.children.find(e=>e.attrs['aria-label']==='Analytics preferences');
  assert.equal(panel.hidden,true);
  const settings=x.document.body.children.find(e=>e.textContent==='Analytics preferences');
  settings.listeners.click();
  assert.equal(panel.hidden,false);
  assert.equal(x.document.head.children.length,0);
});
test('landing and previous content page survive navigation to enquiry page',async()=>{
  const session=storage(); setup({session,pathname:'/blogs/guide/',search:'?utm_source=partner&utm_medium=referral'});
  setup({session,pathname:'/tours/varanasi/'});
  const x=setup({session,pathname:'/plan-my-journey/'}); await x.submit();
  const body=new URLSearchParams(x.calls[0][1].body);
  assert.equal(body.get('landing_page'),'/blogs/guide/'); assert.equal(body.get('enquiry_origin_page'),'/tours/varanasi/'); assert.equal(body.get('utm_source'),'partner');
});
test('a direct enquiry form visit keeps its own origin',()=>{
  const x=setup({pathname:'/plan-my-journey/'});
  assert.equal(x.form.querySelector('[name="enquiry_origin_page"]').value,'/plan-my-journey/');
});
test('analytics exception does not block accepted form redirect',async()=>{
  const x=setup(); x.window.gtag=()=>{throw Error('analytics failed');}; await x.submit(); assert.deepEqual(x.redirects,['/thank-you/']);
});
