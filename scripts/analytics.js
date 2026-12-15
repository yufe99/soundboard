/* Production analytics loader. It reads the site's own settings and
   injects only configured vendor scripts on the production hostname. */
(function () {
  'use strict';

  var PRODUCTION_HOST = 'soundboard.guru';
  var settings = (typeof window.__siteSettings__ === 'object' && window.__siteSettings__) || {};
  var tags = settings.analyticsTags || {};

  if (window.location.hostname !== PRODUCTION_HOST) { return; }

  function addScript(src, options) {
    if (!src) { return; }
    var script = document.createElement('script');
    script.src = src;
    script.async = options && options.async !== false;
    if (options && options.defer) { script.defer = true; }
    if (options && options.attributes) {
      Object.keys(options.attributes).forEach(function (name) {
        script.setAttribute(name, options.attributes[name]);
      });
    }
    document.head.appendChild(script);
  }

  if (tags.ga4) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', tags.ga4);
    addScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(tags.ga4), { async: true });
  }

  if (tags.clarity) {
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    addScript('https://www.clarity.ms/tag/' + encodeURIComponent(tags.clarity), { async: true });
  }

  if (tags.gtm) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    addScript('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(tags.gtm), { async: true });
  }

  if (tags.cloudflare) {
    addScript('https://static.cloudflareinsights.com/beacon.min.js', {
      async: true,
      attributes: { 'data-cf-beacon': JSON.stringify({ token: tags.cloudflare }) }
    });
  }

  if (tags.plausible && tags.plausible.src && tags.plausible.domain) {
    addScript(tags.plausible.src, {
      defer: true,
      attributes: { 'data-domain': tags.plausible.domain }
    });
  }
})();
