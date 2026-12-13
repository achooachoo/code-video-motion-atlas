// Keep the current section when moving between the translated research notes.
(() => {
  'use strict';
  const language = document.getElementById('language');
  function keepSection() {
    if (language) language.hash = location.hash;
  }
  keepSection();
  window.addEventListener('hashchange', keepSection);
  document.addEventListener(
    'play',
    (event) => {
      if (!(event.target instanceof HTMLVideoElement)) return;
      for (const other of document.querySelectorAll('video')) {
        if (event.target !== other && !other.paused) other.pause();
      }
    },
    true,
  );
})();
