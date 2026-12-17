(() => {
  'use strict';

  // Draw in A4 points. The guest's details stay in memory and never enter a URL.
  const W = 595, H = 842, margin = 37, width = W - 2 * margin;
  const body = 'Inter, Arial, sans-serif';
  const display = 'Ysabeau, Georgia, serif';
  const ink = '#292c29', river = '#405c56', clay = '#8d4f3d', line = '#dbd5c9';
  const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim();

  function image(src) {
    const cached = Array.from(document.images).find(img =>
      img.getAttribute('src') === src && img.complete && img.naturalWidth);
    if (cached) return Promise.resolve(cached);
    return new Promise(resolve => {
      const img = new Image();
      // A missing decoration should never prevent an itinerary download.
      const timer = setTimeout(() => resolve(null), 2200);
      img.onload = img.onerror = () => {
        clearTimeout(timer);
        resolve(img.naturalWidth ? img : null);
      };
      img.referrerPolicy = 'no-referrer';
      img.src = src;
    });
  }

  function wrap(ctx, text, max) {
    if (!text) return [];
    const lines = [];
    let current = '';
    for (const word of text.split(' ')) {
      const joined = current ? current + ' ' + word : word;
      if (ctx.measureText(joined).width <= max) {
        current = joined;
        continue;
      }
      if (current) lines.push(current);
      current = word;
      if (ctx.measureText(word).width <= max) continue;
      // Names and scripts without spaces may exceed a full line.
      const parts = typeof Intl.Segmenter === 'function'
        ? Array.from(new Intl.Segmenter().segment(word), part => part.segment)
        : Array.from(word);
      current = '';
      for (const part of parts) {
        if (current && ctx.measureText(current + part).width > max) {
          lines.push(current);
          current = '';
        }
        current += part;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function draw(canvas, data, logo, photo, tourUrl) {
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.scale(canvas.width / W, canvas.height / H);
    ctx.textBaseline = 'alphabetic';
    const links = [];
    function text(value, x, baseline, font, colour = ink, align = 'left') {
      ctx.fillStyle = colour;
      ctx.font = font;
      ctx.textAlign = align;
      ctx.fillText(value, x, baseline);
    }
    function rect(x, y, w, h, colour) {
      ctx.fillStyle = colour;
      ctx.fillRect(x, y, w, h);
    }
    function link(label, url, x, y, size, align) {
      text(label, x, y, '500 ' + size + 'px ' + body, river, align);
      const w = ctx.measureText(label).width;
      const left = x - (align === 'right' ? w : 0);
      links.push({ url, box: [left - 2, H - y - 4, left + w + 2, H - y + size + 2].map(Math.round) });
    }

    const name = clean(data.name);
    const days = data.days.map(day => ({
      heading: clean(day.heading).replace(/^day\s*\d+\s*[.:·–—-]?\s*/i, ''),
      text: clean(day.text)
    }));
    const notes = (data.notes || []).map(clean).filter(Boolean);
    // Measure with the actual fonts available on the device. Save space on
    // longer trips by reducing the photograph before reducing type sizes.
    function layout(scale) {
      const block = (value, size, leading, max, family = body, weight = 400) => {
        const font = weight + ' ' + (size * scale) + 'px ' + family;
        ctx.font = font;
        const lines = wrap(ctx, clean(value), max);
        return { lines, font, step: leading * scale, h: lines.length * leading * scale };
      };
      const guest = block(name ? 'Prepared for ' + name : '', 11, 15, width, body, 600);
      const title = block(data.title, 29, 34, width, display, 600);
      const subtitle = block(data.subtitle, 11.5, 16, width);
      const rows = days.map(day => ({
        heading: block(day.heading, 16, 21, width - 58, display, 600),
        copy: block(day.text, 11.3, 16, width - 58)
      }));
      const price = block(data.price, 13.5, 18, width - 36, body, 600);
      const bullets = notes.map(note => block(note, 10.3, 14.5, width - 50));
      const panel = 23 * scale + price.h + bullets.reduce((h, item) => h + item.h + 4 * scale, 0);
      const total = guest.h + title.h + subtitle.h + 32 * scale + panel +
        rows.reduce((sum, row) => sum + row.heading.h + row.copy.h + 25 * scale, 0);
      return { guest, title, subtitle, rows, price, bullets, panel, total };
    }
    const start = 72, end = 757;
    let scale = days.length === 1 ? 1.16 : days.length === 2 ? 1.08 : 1;
    let fit = layout(scale);
    while (fit.total > end - start && scale > .75) {
      scale -= .025;
      fit = layout(scale);
    }
    if (fit.total > end - start) throw new Error('Itinerary exceeds one page');
    const spare = end - start - fit.total;
    const hero = photo && spare >= 60 ? Math.min(234, spare) : 0;
    const extra = (spare - hero) / (days.length + 2);

    rect(0, 0, W, H, '#ffffff');
    if (logo) ctx.drawImage(logo, margin, 20, 137, 137 * logo.naturalHeight / logo.naturalWidth);
    else text('Tour Varanasi', margin, 44, '600 22px ' + display, clay);
    text('PRIVATE ITINERARY', W - margin, 41, '600 9px ' + body, clay, 'right');
    if (hero) {
      const crop = photo.naturalWidth * hero / width;
      ctx.drawImage(photo, 0, (photo.naturalHeight - crop) * .70, photo.naturalWidth, crop,
        margin, start - 8, width, hero);
    } else rect(margin, start - 8, width, .8, line);

    let y = start + hero + 5 * scale + extra;
    function print(block, x, colour = ink) {
      for (const row of block.lines) {
        text(row, x, y + block.step * .77, block.font, colour);
        y += block.step;
      }
    }
    print(fit.guest, margin, clay);
    print(fit.title, margin);
    y += 4 * scale;
    print(fit.subtitle, margin, river);
    y += 17 * scale + extra;
    fit.rows.forEach((row, i) => {
      rect(margin, y, width, .65, line);
      y += 9 * scale;
      text('DAY', margin, y + 10 * scale, '600 ' + 8.5 * scale + 'px ' + body, clay);
      text(String(i + 1).padStart(2, '0'), margin, y + 33 * scale, '600 ' + 22 * scale + 'px ' + display, clay);
      print(row.heading, margin + 58);
      y += 3 * scale;
      print(row.copy, margin + 58);
      y += 13 * scale + extra;
    });

    y += 6 * scale;
    rect(margin, y, width, fit.panel, '#eef2ee');
    rect(margin, y, 2.5, fit.panel, river);
    y += 11 * scale;
    print(fit.price, margin + 17, river);
    fit.bullets.forEach(item => {
      y += 4 * scale;
      rect(margin + 18, y + 6.8 * scale, 3 * scale, 3 * scale, clay);
      print(item, margin + 30);
    });

    rect(margin, 774, width, .65, line);
    link('tours@tourvaranasi.com', 'mailto:tours@tourvaranasi.com', margin, 794, 10.5, 'left');
    link('WhatsApp +91 74579 05011', 'https://wa.me/917457905011', W - margin, 794, 10.5, 'right');
    link(tourUrl, tourUrl, margin, 814, 9, 'left');
    return links;
  }

  // Embed the canvas JPEG directly. Only predefined links enter PDF syntax.
  // Blob.size counts bytes, including the image's binary stream, for xref.
  function pdf(jpeg, w, h, links) {
    const chunks = [], offsets = [0];
    let bytes = 0;
    function add(value) {
      const part = value instanceof Blob ? value : new Blob([value]);
      chunks.push(part);
      bytes += part.size;
    }
    function object(...parts) {
      const id = offsets.length;
      offsets.push(bytes);
      add(id + ' 0 obj\n');
      parts.forEach(add);
      add('\nendobj\n');
    }
    add('%PDF-1.4\n%âãÏÓ\n');
    object('<< /Type /Catalog /Pages 2 0 R >>');
    object('<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
    const annots = links.map((_, i) => (6 + i) + ' 0 R').join(' ');
    object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Photo 4 0 R >> >> /Contents 5 0 R /Annots [${annots}] >>`);
    object(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.size} >>\nstream\n`, jpeg, '\nendstream');
    const commands = `q\n${W} 0 0 ${H} 0 0 cm\n/Photo Do\nQ\n`;
    object(`<< /Length ${commands.length} >>\nstream\n${commands}endstream`);
    links.forEach(({ url, box }) => {
      object(`<< /Type /Annot /Subtype /Link /Rect [${box.join(' ')}] /Border [0 0 0] /A << /S /URI /URI (${url}) >> >>`);
    });
    const xref = bytes;
    add('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n');
    offsets.slice(1).forEach(offset => add(String(offset).padStart(10, '0') + ' 00000 n \n'));
    add(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(chunks, { type: 'application/pdf' });
  }

  async function download(data) {
    const base = 'https://www.tourvaranasi.com';
    const path = new URL(data.url || '/tours/', base).pathname;
    const tourUrl = base + (/^\/tours\/[a-z0-9-]+\/$/.test(path) ? path : '/tours/');
    const [logo, photo] = await Promise.all([
      image('/tour-varanasi-logo.png'),
      image('/assets/images/user/varanasi-sunrise-boat-homepage.jpg')
    ]);
    const canvas = document.createElement('canvas');
    canvas.width = 3 * W;
    canvas.height = 3 * H;
    try {
      const links = draw(canvas, data, logo, photo, tourUrl);
      const jpeg = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .94));
      if (!jpeg || jpeg.type !== 'image/jpeg') throw new Error('JPEG encoding unavailable');
      const file = pdf(jpeg, canvas.width, canvas.height, links);
      const a = document.createElement('a');
      const local = URL.createObjectURL(file);
      a.href = local;
      a.download = 'Tour-Varanasi-' + data.days.length + '-day-itinerary.pdf';
      a.hidden = true;
      document.body.appendChild(a);
      try {
        a.click();
      } finally {
        a.remove();
        setTimeout(() => URL.revokeObjectURL(local), 60000);
      }
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  window.TVItineraryPDF = { download };
})();
