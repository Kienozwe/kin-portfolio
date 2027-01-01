(function () {
  "use strict";

  document.documentElement.classList.add("js");

  window.Site = window.Site || {};

  Site.qs = (sel, root) => (root || document).querySelector(sel);
  Site.qsa = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /** Escape text before inserting it as HTML. */
  Site.esc = function (value) {
    const div = document.createElement("div");
    div.textContent = value == null ? "" : String(value);
    return div.innerHTML;
  };

  /** Only allow http(s) URLs for external links. */
  Site.safeUrl = function (url) {
    try {
      const u = new URL(url, window.location.href);
      return u.protocol === "http:" || u.protocol === "https:" ? u.href : "";
    } catch (e) {
      return "";
    }
  };

  Site.loadJSON = async function (path) {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(path + " → HTTP " + res.status);
    return res.json();
  };

  /** Fade-in on scroll. */
  Site.observeReveal = function (elements) {
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    elements.forEach((el) => io.observe(el));
  };
})();
