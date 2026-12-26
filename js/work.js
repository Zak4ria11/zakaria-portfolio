(() => {
  const button = document.querySelector('[data-copy]');
  if (!button || !navigator.clipboard?.writeText) return;
  button.hidden = false;
  button.setAttribute('aria-live', 'polite');
  const label = button.textContent;
  let timer;
  button.addEventListener('click', async () => {
    // Keep preview links on the preview host. Exclude referral parameters.
    const url = location.origin + location.pathname;
    try {
      await navigator.clipboard.writeText(url);
      button.textContent = button.dataset.copy;
      clearTimeout(timer);
      timer = setTimeout(() => { button.textContent = label; }, 2000);
    } catch {
      window.prompt(label, url);
    }
  });
})();
