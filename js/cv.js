/* Generates the CV PDF in the browser from data/*.json each time it is downloaded/viewed,
   so editing the JSON files changes the CV automatically. If generation fails for any reason,
   the links fall back to the pre-built static PDF (assets/Kien_S_Salalima_CV.pdf). */
(function () {
  "use strict";

  const FONT_FILES = {
    Name: "assets/fonts/CV-Name.ttf",
    Head: "assets/fonts/CV-Head.ttf",
    Body: "assets/fonts/CV-Body.ttf",
    Sym: "assets/fonts/CV-Symbols.ttf"
  };
  let fontCache = null;

  function toBase64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  async function loadFonts() {
    if (fontCache) return fontCache;
    const out = {};
    await Promise.all(Object.keys(FONT_FILES).map(async (k) => {
      const res = await fetch(FONT_FILES[k]);
      if (!res.ok) throw new Error(FONT_FILES[k] + " → HTTP " + res.status);
      out[k] = toBase64(await res.arrayBuffer());
    }));
    return (fontCache = out);
  }

  /** Load the photo and cover-crop it to the CV's photo box (380:377) as a PNG data URL. */
  function loadPhoto(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = function () {
        const ratio = 380 / 377;
        let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
        if (sw / sh > ratio) { const nw = sh * ratio; sx = (sw - nw) / 2; sw = nw; }
        else { const nh = sw / ratio; sy = (sh - nh) * 0.2; sh = nh; }   // bias toward the top (faces)
        const c = document.createElement("canvas");
        c.width = 760; c.height = Math.round(760 / ratio);
        c.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/png"));
      };
      img.onerror = () => resolve(null);   // CV still builds, just without a photo
      img.src = src;
    });
  }

  Site.generateCV = async function () {
    if (!window.jspdf || !window.CVBuilder) throw new Error("PDF library not loaded");
    const [profile, skills, projects, education, fonts] = await Promise.all([
      Site.loadJSON("data/profile.json"),
      Site.loadJSON("data/skills.json"),
      Site.loadJSON("data/projects.json"),
      Site.loadJSON("data/education.json"),
      loadFonts()
    ]);
    const photo = await loadPhoto(profile.cv.photo);
    const doc = CVBuilder.build(window.jspdf.jsPDF, {
      profile, skills: skills.skills, projects: projects.projects, education: education.education
    }, { fonts, photo });
    return doc.output("blob");
  };

  function saveBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name; a.style.display = "none";
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 4000);
  }

  function fallback(link, name) {
    // Static, pre-built PDF (same file the href points to)
    const a = document.createElement("a");
    a.href = link.getAttribute("data-static") || "assets/Kien_S_Salalima_CV.pdf";
    a.download = name; a.style.display = "none";
    document.body.appendChild(a); a.click(); a.remove();
  }

  Site.initCV = function (cfg) {
    const name = (cfg && cfg.cv && cfg.cv.downloadName) || "Kien_S_Salalima_CV.pdf";

    Site.qsa(".js-cv-download").forEach((link) => {
      link.setAttribute("data-static", link.getAttribute("href"));
      link.addEventListener("click", async function (e) {
        e.preventDefault();
        if (link.dataset.busy) return;
        link.dataset.busy = "1";
        const label = link.textContent;
        link.textContent = "PREPARING…";
        try { saveBlob(await Site.generateCV(), name); }
        catch (err) { console.warn("CV generation failed, using static PDF:", err); fallback(link, name); }
        finally { link.textContent = label; delete link.dataset.busy; }
      });
    });

    Site.qsa(".js-cv-view").forEach((link) => {
      link.setAttribute("data-static", link.getAttribute("href"));
      link.addEventListener("click", async function (e) {
        e.preventDefault();
        const win = window.open("", "_blank");            // open synchronously to avoid popup blockers
        try {
          const url = URL.createObjectURL(await Site.generateCV());
          if (win) win.location.href = url; else window.location.href = url;
        } catch (err) {
          console.warn("CV generation failed, using static PDF:", err);
          const s = link.getAttribute("data-static");
          if (win) win.location.href = s; else window.location.href = s;
        }
      });
    });
  };
})();
