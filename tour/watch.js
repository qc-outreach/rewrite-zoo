(() => {
  const trigger = document.querySelector('#watch-tour');
  const dialog = document.querySelector('#tour-dialog');
  const video = dialog.querySelector('video');
  const fallback = dialog.querySelector('.tour-fallback');

  trigger.addEventListener('click', () => {
    // Select a single movie on demand. Rotating the device won't interrupt playback.
    const portrait = matchMedia('(orientation: portrait)').matches;
    dialog.classList.toggle('portrait', portrait);
    const url = portrait ? 'tour/portrait.mp4' : 'tour/landscape.mp4';
    if (video.getAttribute('src') !== url) {
      video.src = url;
      fallback.href = url;
    }
    dialog.showModal();
    // Native controls stay available if the browser blocks playback.
    video.play().catch(() => {});
  });

  video.addEventListener('error', () => { fallback.hidden = false; });
  video.addEventListener('canplay', () => { fallback.hidden = true; });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === '/') event.stopPropagation();
  });
  dialog.addEventListener('close', () => video.pause());
  function dismissTour() {
    if (dialog.open) {
      video.pause();
      dialog.close();
    }
  }
  window.addEventListener('hashchange', dismissTour);
  window.addEventListener('pagehide', dismissTour);
})();
