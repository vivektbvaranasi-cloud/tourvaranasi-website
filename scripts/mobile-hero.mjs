// Keep the browser's preload scanner and CSS in agreement. Only change known
// local Netlify image URLs, and leave unmatched or layered backgrounds alone.
export function mobileHero(html) {
  const match = html.match(/<link rel="preload" as="image" href="(\/\.netlify\/images\?url=%2Fassets%2Fimages%2F[\w.%+-]+&amp;w=1920&amp;fm=webp&amp;q=78)" fetchpriority="high"\s*\/?>/);
  if (!match || html.includes('data-tv-mobile-hero')) return html;
  const [tag, full] = match;
  const small = full.replace('w=1920','w=828');
  const cssURL = url => url.replaceAll('&amp;', '&');
  const inline = html.match(/<[a-z][^>]*style="background-image:url\('[^']+'\)[^"]*"[^>]*>/g)
    ?.find(t=>t.includes("url('"+full+"')"));
  let selector;
  if (inline) {
    html = html.replace(inline,inline.replace('style="','data-tv-mobile-hero style="'));
    selector = '[data-tv-mobile-hero]';
  } else if (full.includes('pmj-hero-boat-guide.webp') && html.includes("background:url('"+cssURL(full)+"')")) {
    selector = '.pmj-hero';
  } else return html;
  const media = '(max-width: 640px)';
  const preload = tag.replace(full,small).replace(' href=', ' media="'+media+'" href=');
  const desktop = tag.replace(' href=', ' media="not all and '+media+'" href=');
  const style = '<style>@media '+media+'{'+selector+'{background-image:url("'+cssURL(small)+'")!important}}</style>';
  return html.replace(tag,preload+desktop+style);
}

// The homepage uses a real image. Match the preload to the responsive candidates.
export function mobileHome(html) {
  const original = '/assets/images/varanasi-guides/group-boat-diyas-ganga.webp';
  const image = html.match(/<img src="[^"]+"[^>]*fetchpriority="high"[^>]*>/)?.[0];
  const preload = '<link rel="preload" href="'+original+'" as="image" fetchpriority="high"/>';
  if (!image?.includes(original) || !html.includes(preload)) return html;
  const src = '/.netlify/images?url='+encodeURIComponent(original)+'&amp;w=828&amp;fm=webp&amp;q=78';
  const candidates = src+' 828w, '+original+' 1536w';
  const sizes = '(max-width: 640px) 92vw, 760px';
  return html.replace(preload,preload.replace(' as=', ' imagesrcset="'+candidates+'" imagesizes="'+sizes+'" as='))
    .replace(image,image.replace(' alt=', ' srcset="'+candidates+'" sizes="'+sizes+'" alt='));
}
