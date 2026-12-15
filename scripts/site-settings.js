/* Soundboard site settings — the one place this site keeps its own analytics ids.
   Every HTML page loads this file first; the measurement helper
   (scripts/site-events.js) reads the ids from here. No analytics id is
   written anywhere else in the site. */
window.__siteSettings__ = {
  analyticsTags: {
    ga4: "G-PCK8W79XBE",
    clarity: "zlid6wkoa5",
    cloudflare: "d49adc7b17ea48f9b9f3e63aecf1d303",
    plausible: {
      src: "https://plausible.shipsolo.io/js/script.js",
      domain: "soundboard.guru"
    }
  }
};
