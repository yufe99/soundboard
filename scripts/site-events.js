/* Shared site event helper — the one place this site records an event.
   Every page loads this file after scripts/site-settings.js; call
   window.siteEvents.record(name, props) at the moment each event happens:
   never on page load, once per occurrence.

   For every event it records it:
     - POSTs { name, path, props } to /api/_site/events — the site's Worker
       keeps the row in its D1 shipsite_events table; and
     - calls window.clarity?.("event", name) then
       window.clarity?.("set", "funnel_step", name), so Clarity's recordings
       can be found by what the visitor did (Studio opens them filtered on
       the step, e.g. task_start, checkout).

   The site's analytics ids are read from its own settings file
   (scripts/site-settings.js: window.__siteSettings__.analyticsTags). */
(function () {
  'use strict';

  var settings = (typeof window.__siteSettings__ === 'object' && window.__siteSettings__) || {};
  var analyticsTags = settings.analyticsTags || {};

  /* Events only the Worker's own code may write (payments): a browser must
     never be able to report a payment that did not happen. */
  var WORKER_ONLY = { purchase: 1, refund: 1, checkout_started: 1, checkout_completed: 1 };

  function pagePath() {
    return location.pathname + location.search;
  }

  function send(name, props) {
    var body = JSON.stringify({
      name: name,
      path: pagePath(),
      props: (props && typeof props === 'object') ? props : {}
    });

    /* Clarity for every recorded event, literal and unconditional: the
       optional-chaining call is safe before the Clarity script is up. */
    window.clarity?.("event", name);
    window.clarity?.("set", "funnel_step", name);

    /* The site's own record. sendBeacon is preferred and never leaves a
       response open; fall back to keepalive fetch only when sendBeacon is
       unavailable. */
    var blob = new Blob([body], { type: 'application/json' });
    if (navigator.sendBeacon && navigator.sendBeacon('/api/_site/events', blob)) {
      return;
    }
    fetch('/api/_site/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body,
      keepalive: true
    }).then(function (r) {
      if (r && r.body && typeof r.body.cancel === 'function') { r.body.cancel(); }
    }).catch(function () { /* measurement must never break the page */ });
  }

  function pageViewProps() {
    var props = {};
    var navEntry = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
    var referrer = document.referrer || '';
    var sameHost = false;
    if (referrer) {
      try { sameHost = new URL(referrer).origin === location.origin; } catch (e) { sameHost = false; }
    }
    var entrance = (referrer === '' || !sameHost) && navEntry.type !== 'reload';
    if (entrance) {
      props.entrance = true;
      if (referrer && !sameHost) {
        try { props.referrer = new URL(referrer).hostname; } catch (e) { /* ignore */ }
      }
      var utmSource = new URLSearchParams(location.search).get('utm_source');
      if (utmSource) { props.utm_source = utmSource; }
    }
    return props;
  }

  var pageViewSent = false;
  function firePageView() {
    if (pageViewSent) { return; }
    pageViewSent = true;
    send('page_view', pageViewProps());
  }

  function onPageShown() {
    /* page_view fires once the page is actually displayed, never
       synchronously while this script loads and never batched on load. */
    if (document.visibilityState === 'visible') {
      requestAnimationFrame(firePageView);
    } else {
      document.addEventListener('visibilitychange', firePageView, { once: true });
    }
  }

  if (document.readyState === 'complete') {
    requestAnimationFrame(onPageShown);
  } else {
    window.addEventListener('load', onPageShown);
  }

  window.siteEvents = {
    /* record(name, props) — fire at the moment the event happens. */
    record: function (recordName, props) {
      var name = String(recordName || '');
      if (!/^[a-z][a-z0-9_]{1,39}$/.test(name)) { return; }
      if (WORKER_ONLY[name]) { return; }
      if (name === 'page_view') { pageViewSent = true; }
      send(name, props);
    }
  };
})();
