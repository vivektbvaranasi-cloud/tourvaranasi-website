import test from 'node:test';
import assert from 'node:assert/strict';
import { mobileHero } from '../scripts/mobile-hero.mjs';

test('mobile preloads match the selected hero and exclude desktop widths', () => {
  const url='/.netlify/images?url=%2Fassets%2Fimages%2Fuser%2Fsunrise.jpg&amp;w=1920&amp;fm=webp&amp;q=78';
  const preload='<link rel="preload" as="image" href="'+url+'" fetchpriority="high"/>';
  const hero='<div style="background-image:url(\''+url+'\')"></div>';
  const result=mobileHero(preload+hero);
  assert.ok(result.includes('media="not all and (max-width: 640px)" href="'+url+'"'));
  assert.ok(result.includes('media="(max-width: 640px)" href="'+url.replace('1920','828')+'"'));
  assert.ok(result.includes(url.replace('1920','828').replaceAll('&amp;','&')));
  assert.equal(mobileHero(result),result);
  assert.equal(mobileHero(preload),preload);
});
