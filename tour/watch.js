(() => {
  const dialog = document.querySelector('#tour-dialog');
  const title = dialog.querySelector('#tour-title');
  const fallback = dialog.querySelector('.tour-fallback');
  let active;

  for (const trigger of document.querySelectorAll('.home-tours [data-tour]')) {
    const video = document.getElementById(trigger.dataset.tour);
    trigger.addEventListener('click', () => {
      // Only load the selected language. Rotation never interrupts a playing tour.
      const portrait = !!video.dataset.portrait && matchMedia('(orientation: portrait)').matches;
      const url = portrait ? video.dataset.portrait : video.dataset.src;
      dialog.classList.toggle('portrait', portrait);
      title.textContent = video.getAttribute('aria-label');
      fallback.href = url;
      fallback.hidden = true;
      active = video;
      video.hidden = false;
      if (video.getAttribute('src') !== url || video.error) video.src = url;
      dialog.showModal();
      // Leave native controls available if automatic playback is blocked.
      video.play().catch(() => {});
    });
    video.addEventListener('error', () => {
      if (video === active) fallback.hidden = false;
    });
  }

  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === '/') event.stopPropagation();
  });
  dialog.addEventListener('close', () => {
    if (active) {
      active.pause();
      active.hidden = true;
      active = null;
    }
  });
  function dismissTour() {
    if (dialog.open) {
      active.pause();
      dialog.close();
    }
  }
  window.addEventListener('hashchange', dismissTour);
  window.addEventListener('pagehide', dismissTour);
})();
