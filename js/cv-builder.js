/* CV builder — draws the CV (minimalist black-and-white template) with jsPDF.
   Pure function: no DOM or network access, so the same code runs in the browser
   (js/cv.js) and in Node (tools/build-cv.js, used for the static fallback PDF). */
(function (root) {
  "use strict";

  const W = 595.28, H = 841.89;
  const K = W / 1414;          // template pixel -> pt
  const LIMIT = 1900;          // bottom margin, in template px
  const INK = [27, 27, 27];

  /**
   * @param {Function} jsPDF   the jsPDF constructor
   * @param {object}   data    { profile, skills, projects, education }  (contents of data/*.json)
   * @param {object}   assets  { fonts: {Name, Head, Body, Sym}  (base64 TTF),  photo: dataURL (PNG) }
   */
  function build(jsPDF, data, assets) {
    const { profile, skills, projects, education } = data;
    const cv = profile.cv;
    const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
    doc.setProperties({ title: profile.name + " — Curriculum Vitae", author: profile.name });

    ["Name", "Head", "Body", "Sym"].forEach(function (key) {
      const file = "CV-" + key + ".ttf";
      doc.addFileToVFS(file, assets.fonts[key]);
      doc.addFont(file, key, "normal");
    });

    const X = (px) => px * K;

    function text(px, py, s, font, sizePx) {
      doc.setFont(font, "normal");
      doc.setFontSize(sizePx * K);
      doc.setTextColor(INK[0], INK[1], INK[2]);
      doc.text(String(s), X(px), py * K);
    }
    function widthPx(s, font, sizePx) {
      doc.setFont(font, "normal");
      doc.setFontSize(sizePx * K);
      return doc.getTextWidth(String(s)) / K;
    }
    function fit(s, font, targetPx) { return targetPx / (widthPx(s, font, 100) / 100); }
    function wrap(s, font, sizePx, maxPx) {
      const lines = []; let cur = "";
      String(s).split(/\s+/).forEach(function (w) {
        const t = (cur + " " + w).trim();
        if (widthPx(t, font, sizePx) <= maxPx) cur = t; else { lines.push(cur); cur = w; }
      });
      lines.push(cur);
      return lines;
    }
    function rule(py, x1, x2) {
      doc.setDrawColor(INK[0], INK[1], INK[2]);
      doc.setLineWidth(4 * K);
      doc.line(X(x1 || 138), py * K, X(x2 || 1275), py * K);
    }
    function dot(px, py) {
      doc.setFillColor(INK[0], INK[1], INK[2]);
      doc.circle(X(px), (py - 9) * K, 4.2 * K, "F");
    }

    // ---------- header ----------
    const nameUpper = profile.name.toUpperCase();
    text(142, 218, nameUpper, "Name", fit(nameUpper, "Name", 480));
    text(138, 292, cv.title, "Head", Math.min(34, fit(cv.title, "Head", 690)));

    // contact icons
    doc.setFillColor(INK[0], INK[1], INK[2]);
    doc.circle(X(157), 360 * K, 11 * K, "F");                         // pin head
    doc.triangle(X(146.5), 363 * K, X(167.5), 363 * K, X(157), 385 * K, "F");  // pin tip
    doc.setFillColor(255, 255, 255);
    doc.circle(X(157), 360 * K, 4.6 * K, "F");                        // pin hole
    text(141, 415, "\u260E", "Sym", 27);
    text(140, 457, "\u2709", "Sym", 27);
    text(188, 374, cv.contact.address, "Body", 27);
    text(188, 415, cv.contact.phone, "Body", 27);
    text(188, 457, cv.contact.email, "Body", 27);

    if (assets.photo) doc.addImage(assets.photo, "PNG", X(856), 92 * K, X(380), 377 * K);

    // ---------- flowing sections ----------
    let y = 496;
    function section(title, need) {
      if (y + need > LIMIT) { doc.addPage(); y = 70; } else { rule(y); }
      text(138, y + 56, title, "Head", 39);
      y += 56;
    }

    section("PERSONAL DETAILS", 220);
    y += 36;
    cv.personalDetails.forEach(function (s) { dot(160, y); text(188, y, s, "Body", 25); y += 34; });
    y += 2;

    section("PROFILE", 330);
    y += 36;
    wrap(profile.bio.replace(/^Hi, I'm [^,]+, an /, "An "), "Body", 26, 1100).forEach(function (ln) {
      text(148, y, ln, "Body", 26); y += 38;
    });
    y += 4;
    ["Primary interest: " + profile.primaryInterest, "Secondary interest: " + profile.secondaryInterest].forEach(function (s) {
      dot(160, y); text(188, y, s, "Body", 25); y += 37;
    });
    y += 10;

    const edu = education.slice().reverse();     // most recent first
    section("EDUCATION", 120 + edu.length * 110);
    y += 40;
    edu.forEach(function (e) {
      text(148, y, e.school, "Head", 26); y += 35;
      const bits = [];
      if (e.program) bits.push(e.program);
      if (e.location) bits.push(e.location);
      bits.push(e.level);
      if (e.status) bits.push(e.status);
      wrap(bits.join(" \u2014 "), "Body", 24, 1100).forEach(function (ln) { text(148, y, ln, "Body", 24); y += 34; });
      y += 10;
    });

    section("SKILLS", 340);
    y += 42;
    const colX = [148, 728];
    for (let r = 0; r < skills.length; r += 2) {
      const ends = [];
      skills.slice(r, r + 2).forEach(function (sk, col) {
        let ty = y;
        text(colX[col], ty, sk.title, "Head", 22); ty += 35;
        wrap(sk.items.join(", "), "Body", 23, 520).forEach(function (ln) { text(colX[col], ty, ln, "Body", 23); ty += 32; });
        ends.push(ty);
      });
      y = Math.max.apply(null, ends) + 8;
    }

    section("PROJECTS", 120 + 2 * 200);
    y += 44;
    projects.forEach(function (p) {
      const d = wrap(p.description, "Body", 23, 1080);
      const tech = wrap("Technologies: " + p.tags.join(", "), "Body", 23, 1080);
      const need = 35 + (d.length + tech.length) * 32 + 22;
      if (y + need > LIMIT) { doc.addPage(); y = 110; }
      text(148, y, p.id + "  " + p.title, "Head", 26); y += 36;
      d.concat(tech).forEach(function (ln) { text(148, y, ln, "Body", 23); y += 32; });
      y += 18;
    });

    return doc;
  }

  const api = { build: build };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CVBuilder = api;
})(typeof window !== "undefined" ? window : globalThis);
