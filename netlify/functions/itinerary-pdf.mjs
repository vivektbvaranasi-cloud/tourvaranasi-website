import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { sourceFields } from '../../scripts/enquiry-source-fields.mjs';

const cities = { varanasi: 'Varanasi', ayodhya: 'Ayodhya', lucknow: 'Lucknow' };
const durations = ['one-day', 'two-days', 'three-days'];

export default async function itineraryPdf(request, context) {
  const file = context.params.filename;
  const match = /^(varanasi|ayodhya|lucknow)-([1-3])-day-itinerary\.pdf$/.exec(file);
  if (!match) return new Response('Itinerary not found.', { status: 404 });
  const [, city, days] = match;
  const route = `/tours/${city}-tour-in-${durations[Number(days) - 1]}/`;
  const headers = { 'Cache-Control': 'private, no-store' };
  if (request.method === 'GET' || request.method === 'HEAD') {
    return new Response(null, { status: 303, headers: { ...headers, Location: route + '#itinerary-pdf' } });
  }
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD, POST' } });
  }
  const fields = new URLSearchParams(await request.text());
  const email = (fields.get('email') || '').trim();
  const requirements = (fields.get('requirements') || '').trim();
  if (fields.get('website') || email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/u.test(email) || requirements.length > 1000) {
    return new Response('Please return to the itinerary form and enter a valid email address.', { status: 422, headers });
  }

  const entry = new URLSearchParams({
    'form-name': 'itinerary-downloads', email, requirements,
    itinerary: `${days}-day ${cities[city]} itinerary`, website: '',
  });
  for (const name of sourceFields) entry.set(name, name === 'source_page' ? route : (fields.get(name) || '').slice(0, 500));
  try {
    // Read the file first so a missing asset never creates an unfulfilled lead.
    const pdf = await readFile(join(process.cwd(), 'downloads', file));
    const site = context.deploy.published ? context.site.url : `https://${context.deploy.id}--${context.site.name}.netlify.app`;
    const captured = await fetch(new URL('/', site), {
      method: 'POST', body: entry, redirect: 'manual',
    });
    if (!captured.ok && captured.status !== 303) throw new Error('Form capture failed');
    return new Response(pdf, { headers: {
      ...headers, 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${file}"`,
    } });
  } catch {
    return new Response('Your PDF could not be prepared. Please go back and try again.', { status: 503, headers });
  }
}

export const config = { path: '/downloads/:filename', preferStatic: false };
