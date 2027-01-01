(function () {
  "use strict";

  async function init() {
    // CV links: wire path/name from config so there is one source of truth.
    let cfg = null;
    try { cfg = await Site.loadJSON("data/config.json"); } catch (e) { console.warn(e); }

    if (cfg && cfg.cv) {
      Site.qsa('a[download]').forEach((a) => {
        a.setAttribute("href", cfg.cv.path);
        a.setAttribute("download", cfg.cv.downloadName);
      });
      Site.qsa('a[href$="Kien_S_Salalima_CV.pdf"]:not([download])').forEach((a) => a.setAttribute("href", cfg.cv.path));
    }

    Site.initCV(cfg);

    if (cfg && cfg.contact) Site.renderContactLinks(cfg.contact);
    else Site.renderContactLinks({});

    await Site.loadAndRender();

    Site.observeReveal(Site.qsa(".reveal, .stagger, .tl-item"));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
