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

  window.siteEvents = {
    /* record(name, props) — fire at the moment the event happens. */
    record: function (recordName, props) {
      var name = String(recordName || '');
      if (!/^[a-z][a-z0-9_]{1,39}$/.test(name)) { return; }
      if (WORKER_ONLY[name]) { return; }

      var body = JSON.stringify({
        name: name,
        path: pagePath(),
        props: (props && typeof props === 'object') ? props : {}
      });

      /* Clarity: tag the recording with the step the visitor reached.
         Called for every recorded event when the site's Clarity tag is
         configured (scripts/site-settings.js) or the Clarity script is up. */
      if (analyticsTags.clarity || typeof window.clarity === 'function') {
        window.clarity?.("event", name);
        window.clarity?.("set", "funnel_step", name);
      }

      /* The site's own record. keepalive + cancel the response body so the
         fetch never stays open and the page still reaches network-idle. */
      fetch('/api/_site/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body,
        keepalive: true
      }).then(function (r) {
        if (r && r.body && typeof r.body.cancel === 'function') { r.body.cancel(); }
      }).catch(function () { /* measurement must never break the page */ });
    }
  };
})();
