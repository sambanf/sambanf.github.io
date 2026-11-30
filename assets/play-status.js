/* ============================================================
   Google Play button gate for the app pages.

   Mark each store button as unreleased in the HTML:
     <a class="btn-play" data-play="com.example.app" aria-disabled="true">
       ... <span class="sm" data-i18n="playSoon">Coming soon on</span> ...
     </a>

   This script reads assets/play-status.json ({ "package": true|false })
   and turns every button whose package is true into a live link.
   The JSON is updated by .github/workflows/play-status.yml, which
   checks the public Play Store page once a day. If the fetch fails,
   buttons stay disabled.
   ============================================================ */

(function () {
  'use strict';

  var buttons = document.querySelectorAll('a[data-play]');
  if (!buttons.length) return;

  var script = document.currentScript;
  var url = new URL('play-status.json', script ? script.src : location.href);

  fetch(url, { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (status) {
      buttons.forEach(function (a) {
        var pkg = a.getAttribute('data-play');
        if (status[pkg] !== true) return;
        a.href = 'https://play.google.com/store/apps/details?id=' + encodeURIComponent(pkg);
        a.removeAttribute('aria-disabled');
        var sm = a.querySelector('[data-i18n="playSoon"]');
        if (sm) {
          sm.setAttribute('data-i18n', 'playSm');
          sm.textContent = window.SiteLang && window.SiteLang._dict
            ? window.SiteLang.t('playSm')
            : 'Get it on';
        }
      });
    })
    .catch(function () { /* offline or blocked: leave disabled */ });
})();
