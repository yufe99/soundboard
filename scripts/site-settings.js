/* Soundboard site settings — the one place this site keeps its own analytics ids.
   Every HTML page loads this file first; the measurement helper
   (scripts/site-events.js) reads the ids from here. No analytics id is
   written anywhere else in the site. */
window.__siteSettings__ = {
  routes: [
    {
      path: "/discord-soundboard",
      title: "Discord Soundboard Sounds — Free, Copyright-Safe Effects",
      description: "Free Discord soundboard sounds with length and file-size details, so you can check they fit Discord's limits before uploading. Synthesized, no signup."
    }
  ],
  analyticsTags: {
    clarity: "zlid6wkoa5"
  }
};
