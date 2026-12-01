import { readFileSync } from 'node:fs';

const catalogue = JSON.parse(readFileSync(new URL('./tour-pricing.json', import.meta.url), 'utf8'));
const rates = new Map(catalogue.items.map(item => [item.url, item]));

export function formatTourPrice(url, guests = 1) {
  const item = rates.get(url);
  if (!item || !Number.isFinite(item.price) || item.minimumGuests !== 2 || !catalogue.gstIncluded) {
    throw new Error(`Missing or incompatible published tour price: ${url}`);
  }
  return (item.price * guests).toLocaleString('en-IN');
}
