// Sends the reader to the page in the language that was chosen at the top of the page, or else in the browser's: Chinese, and
// English for everyone else. Both have the same addresses, with /en/ in front of the English ones, and the same anchors.
'use strict';

(() => {
  const here = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
  const chosen = () => { try { return localStorage.getItem('language'); } catch { return null; } };
  const browsers = () => (navigator.languages || [navigator.language || '']).map((tag) => tag.slice(0, 2).toLowerCase()).find((tag) => tag === 'zh' || tag === 'en');
  const wanted = chosen() || browsers() || 'en';
  // (A search engine asks for each language by its address.)
  if (wanted !== here && !/bot|crawler|spider/i.test(navigator.userAgent)) {
    location.replace((here === 'zh' ? '/en' + location.pathname : location.pathname.slice(3)) + location.search + location.hash);
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-language]');
    if (!link) return;
    try { localStorage.setItem('language', link.dataset.language); } catch { /* It is asked of the browser again. */ }
    link.hash = location.hash;
  });
})();
