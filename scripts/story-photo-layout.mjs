// Render the text-only variants after story photography has been selected.
// There is no client-side layout step or dependency on image load events.
const badge = '<span class="tv-pdf-cover tv-pdf-badge" aria-hidden="true">PDF</span>';

const badgeCSS = `
.tv-pdf-box .tv-pdf-badge {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  position: relative;
  aspect-ratio: 4 / 5;
  background: #e1f2ed;
  color: #124e4d;
  border: 0;
  border-radius: 5px;
  box-shadow: none;
  clip-path: polygon(0 0, 76% 0, 100% 19.2%, 100% 100%, 0 100%);
  font-size: clamp(15px, 2vw, 19px);
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: .075em;
}
.tv-pdf-badge::before, .tv-pdf-badge::after { content: ""; position: absolute; }
.tv-pdf-badge::before { right: 0; top: 0; width: 24%; height: 19.2%; background: #8fbab0; border-radius: 0 0 0 4px; }
.tv-pdf-badge::after { bottom: 19%; width: 40%; height: 2px; background: #ad7845; }
`;

const dayCSS = `
body .itinerary-day[data-story-text] { display: block !important; }
body .itinerary-day[data-story-text] > .itinerary-copy,
body .itinerary-day[data-story-text] .itinerary-copy p { max-width: none !important; }
`;

const cardCSS = `
body .card[data-story-text] {
  display: flex;
  flex-direction: column;
  background: #eff7f4 !important;
  border: 1px solid #c5d7d0 !important;
  border-radius: 12px !important;
}
body .card[data-story-text] > .body { padding: 22px; background: transparent !important; }
body .card[data-story-text] > .body > .meta { color: #124e4d !important; }
body .card[data-story-text] > .body p { margin-bottom: 0; }
body a.card[data-story-text] > .tv-card-price { margin: auto 22px 22px; border-color: #c5d7d0; }
body a.card[data-story-text]:hover h3 { text-decoration: underline; text-underline-offset: .18em; }
`;

const soloCSS = `
body .prose .story-single { grid-template-columns: minmax(0,1fr); max-width: 680px; margin-inline: auto; }
body .prose .story-single.portraits { max-width: 420px; }
body .prose .story-single figure img { height: auto; aspect-ratio: auto; }
`;

export function layout(html) {
  html = html
    .replace(/<style id="story-photo-layout">[\s\S]*?<\/style>\n?/g, '')
    .replace(/<img\b[^>]*class="tv-pdf-cover"[^>]*>/g, badge)
    .replace(/(<article\b[^>]*class="itinerary-day[^"]*"[^>]*)>\s*<!--no-day-photo-->/g, '$1 data-story-text>')
    .replace(/(<(?:a|div)\b[^>]*class="card"[^>]*)>\s*<!--no-card-photo-->/g, '$1 data-story-text>');

  // A paired gallery can lose either or both figures, including their captions.
  // Remove group labels describing two scenes when only one scene survives.
  html = html.replace(/<div\b[^>]*class="(pair(?: [^"]*)?|price-intent-photos)"[^>]*>([\s\S]*?)<\/div>/g,
    (original, classes, content) => {
      if (!content.trim()) return '';
      if (!/^\s*<figure\b/.test(content) || (content.match(/<figure\b/g) || []).length !== 1) return original;
      return `<div class="story-single ${classes}">${content}</div>`;
    });

  const css = [
    html.includes('class="tv-pdf-cover tv-pdf-badge"') && badgeCSS,
    /<article\b[^>]* data-story-text>/.test(html) && dayCSS,
    /<(?:a|div)\b[^>]* data-story-text>/.test(html) && cardCSS,
    html.includes('class="story-single ') && soloCSS
  ].filter(Boolean).join('');
  return css ? html.replace('</head>', `<style id="story-photo-layout">${css}</style>\n</head>`) : html;
}
