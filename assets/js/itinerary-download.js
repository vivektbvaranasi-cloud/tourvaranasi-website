(() => {
  const form = document.querySelector('form[data-brochure-request]');
  if (!form) return;
  const controls = form.parentElement;
  const status = controls.querySelector('[role="status"]');
  const result = controls.querySelector('.tv-pdf-result');
  const download = result.querySelector('a[download]');
  const button = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity() || form.elements.website.value) return;
    button.disabled = true;
    status.textContent = 'Preparing your download…';
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString(),
      });
      if (!response.ok || response.headers.get('Content-Type')?.split(';')[0] !== 'application/pdf') throw new Error('Download unavailable');
      download.href = URL.createObjectURL(await response.blob());
    } catch {
      button.disabled = false;
      status.textContent = 'Your request could not be confirmed. Please check your connection and try again.';
      return;
    }
    form.hidden = true;
    result.hidden = false;
    status.textContent = 'Your itinerary and quote are ready. If the download does not start, use the link below.';
    form.dispatchEvent(new Event('tv:brochure-accepted', { bubbles: true }));
    download.focus();
    download.click();
  });
})();
