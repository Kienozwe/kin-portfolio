(function () {
  "use strict";

  const burger = document.getElementById("navBurger");
  const list = document.getElementById("navLinks");
  const links = Site.qsa(".nav__link");

  function setOpen(open) {
    if (!burger || !list) return;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    list.classList.toggle("is-open", open);
  }

  if (burger) {
    burger.addEventListener("click", () => setOpen(burger.getAttribute("aria-expanded") !== "true"));
  }
  links.forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  window.addEventListener("resize", () => { if (window.innerWidth > 960) setOpen(false); });

  // Active link tracking
  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === id));
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((s) => io.observe(s));
  }
})();
