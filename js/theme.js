(function () {
  "use strict";

  const KEY = "ks-theme";
  const root = document.documentElement;
  const btn = document.getElementById("themeToggle");
  const meta = document.querySelector('meta[name="theme-color"]');

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    if (meta) meta.setAttribute("content", theme === "dark" ? "#080D18" : "#E3EAF3");
    if (btn) {
      const toLight = theme === "dark";
      btn.setAttribute("aria-label", toLight ? "Switch to light theme" : "Switch to dark theme");
      btn.setAttribute("aria-pressed", String(!toLight));
    }
  }

  // Default is always dark unless the visitor explicitly chose otherwise.
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* storage unavailable */ }
  apply(saved === "light" ? "light" : "dark");

  if (btn) {
    btn.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      apply(next);
      try { localStorage.setItem(KEY, next); } catch (e) { /* ignore */ }
    });
  }
})();
