import test from 'node:test';
import assert from 'node:assert/strict';
import itineraryPdf from '../netlify/functions/itinerary-pdf.mjs';

const site = { name: 'tourvaranasi-website', url: 'https://www.tourvaranasi.com' };
const filename = 'varanasi-2-day-itinerary.pdf';
const handle = (method, fields, file = filename) => itineraryPdf(new Request(site.url + '/downloads/' + file, {
  method, body: fields && new URLSearchParams(fields),
}), { params: { filename: file }, site, deploy: { published: true } });

test('a shared brochure link opens its own email form', async () => {
  for (const city of ['varanasi', 'ayodhya', 'lucknow']) {
    for (const [i, duration] of ['one-day', 'two-days', 'three-days'].entries()) {
      const response = await handle('GET', undefined, `${city}-${i + 1}-day-itinerary.pdf`);
      assert.equal(response.status, 303);
      assert.equal(response.headers.get('location'), `/tours/${city}-tour-in-${duration}/#itinerary-pdf`);
    }
  }
});

test('invalid email and honeypot submissions neither create leads nor download files', async t => {
  const capture = t.mock.method(globalThis, 'fetch', () => { throw Error('Unexpected capture'); });
  for (const fields of [{}, {email:'8076129861'}, {email:'guest@example'}, {email:'guest@example.com',website:'bot'}]) {
    assert.equal((await handle('POST', fields)).status, 422);
  }
  assert.equal(capture.mock.callCount(), 0);
});

test('a PDF is delivered only after capturing the email and optional requirements', async t => {
  let accepting = false;
  const capture = t.mock.method(globalThis, 'fetch', async () => new Response(null, {status: accepting ? 200 : 503}));
  const lead = {email:'guest@example.org', requirements:'Two guests in January. We would love a sunrise boat ride.'};
  assert.equal((await handle('POST', lead)).status, 503);
  accepting = true;
  for (const requirements of [lead.requirements, '']) {
    const result = await handle('POST', {...lead,requirements});
    const [url, options] = capture.mock.calls.at(-1).arguments;
    assert.equal(String(url), site.url + '/');
    assert.equal(options.body.get('email'), lead.email);
    assert.equal(options.body.get('requirements'), requirements);
    assert.equal(options.body.get('form-name'), 'itinerary-downloads');
    assert.equal(options.body.get('itinerary'), '2-day Varanasi itinerary');
    assert.equal(result.status, 200);
    assert.equal(result.headers.get('Content-Type'), 'application/pdf');
    assert.ok(result.headers.get('Content-Disposition').includes(filename));
    assert.equal(Buffer.from(await result.arrayBuffer()).subarray(0,5).toString(), '%PDF-');
  }
});
