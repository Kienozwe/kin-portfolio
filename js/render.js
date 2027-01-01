(function () {
  "use strict";

  const { esc, safeUrl, qs } = Site;

  function loadError(target, file) {
    target.innerHTML =
      '<p class="load-error">Could not load ' + esc(file) +
      '. Open this site through a web server (for example <code>python3 -m http.server</code>) rather than as a local file.</p>';
  }

  Site.renderSkills = function (skills) {
    const grid = qs("#skillsGrid");
    grid.classList.add("stagger");
    grid.innerHTML = skills.map((s) => `
      <article class="skill-card">
        <div class="skill-card__top">
          <span class="skill-card__id">${esc(s.id)} //</span>
          <span class="skill-card__label">${esc(s.label)}</span>
        </div>
        <h3 class="skill-card__title">${esc(s.title)}</h3>
        <p class="skill-card__desc">${esc(s.description)}</p>
        <ul class="skill-card__items">${s.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
        <div class="tags">${s.items.slice(0, 3).map((i) => `<span class="tag">${esc(i.split(" ")[0].toUpperCase())}</span>`).join("")}</div>
      </article>`).join("");
  };

  Site.renderProjects = function (projects) {
    const grid = qs("#projectsGrid");
    grid.classList.add("stagger");
    grid.innerHTML = projects.map((p) => {
      const view = safeUrl(p.viewUrl);
      const gh = safeUrl(p.githubUrl);
      const viewBtn = view
        ? `<a class="btn btn--primary" href="${esc(view)}" target="_blank" rel="noopener noreferrer">VIEW PROJECT ↗</a>`
        : `<span class="btn btn--primary btn--disabled" aria-disabled="true" title="Link not provided yet">VIEW PROJECT ↗</span>`;
      const ghBtn = gh
        ? `<a class="btn btn--ghost" href="${esc(gh)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(p.title)} on GitHub">GITHUB ↗</a>`
        : `<span class="btn btn--ghost btn--disabled" aria-disabled="true" title="No repository linked yet">GITHUB</span>`;
      return `
      <article class="project-card">
        <div class="project-card__media">
          <img src="${esc(p.preview)}" alt="${esc(p.title)} preview" width="640" height="360" loading="lazy">
          <span class="project-card__num">PROJECT ${esc(p.id)}</span>
        </div>
        <div class="project-card__body">
          <h3 class="project-card__title">${esc(p.title)}</h3>
          <p class="project-card__desc">${esc(p.description)}</p>
          <div class="tags">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
          <div class="project-card__actions">${viewBtn}${ghBtn}</div>
        </div>
      </article>`;
    }).join("");
  };

  Site.renderEducation = function (items) {
    const list = qs("#timeline");
    list.innerHTML = items.map((e) => `
      <li class="tl-item">
        <article class="tl-card">
          <div class="tl-card__top">
            <span class="tl-card__id">${esc(e.id)}</span>
            <span class="tl-card__stage">${esc(e.stage)}</span>
          </div>
          <h3 class="tl-card__school">${esc(e.school)}</h3>
          <div class="tl-card__meta">
            ${e.program ? `<span>Program: ${esc(e.program)}</span>` : ""}
            ${e.location ? `<span>${esc(e.location)}</span>` : ""}
            <span>Level: ${esc(e.level)}</span>
          </div>
          ${e.status ? `<span class="tl-card__status">STATUS: ${esc(e.status.toUpperCase())}</span>` : ""}
        </article>
      </li>`).join("");
  };

  Site.renderContactLinks = function (contact) {
    const ul = qs("#contactLinks");
    const rows = [
      ["EMAIL", contact.email, (v) => "mailto:" + v, (v) => v],
      ["GITHUB", contact.github, safeUrl, () => "↗"],
      ["FACEBOOK", contact.facebook, safeUrl, () => "↗"],
      ["INSTAGRAM", contact.instagram, safeUrl, () => "↗"]
    ];
    ul.innerHTML = rows.map(([label, value, toHref, toText]) => {
      const href = value ? toHref(value) : "";
      if (!href) {
        return `<li><span class="is-empty" style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;background:var(--bg-2);border:1px dashed var(--border);font-family:var(--font-mono);font-size:.78rem;letter-spacing:.12em;opacity:.55"><span>${label}</span><small>NOT ADDED YET</small></span></li>`;
      }
      const ext = label === "EMAIL" ? "" : ' target="_blank" rel="noopener noreferrer"';
      return `<li><a href="${esc(href)}"${ext}><span>${label}</span><small>${esc(toText(value))}</small></a></li>`;
    }).join("");
  };

  Site.renderProfile = function (p) {
    qs("#aboutBio").textContent = p.bio;
    const cards = [
      ["NAME", p.name], ["COURSE", p.course], ["LOCATION", p.location],
      ["PRIMARY INTEREST", p.primaryInterest], ["SECONDARY INTEREST", p.secondaryInterest]
    ];
    qs("#infoGrid").innerHTML = cards.map((c, i) =>
      `<div class="info-card${i === cards.length - 1 ? " info-card--wide" : ""}"><dt>${esc(c[0])}</dt><dd>${esc(c[1])}</dd></div>`
    ).join("");
  };

  Site.loadAndRender = async function () {
    const jobs = [
      ["data/skills.json", "#skillsGrid", (d) => Site.renderSkills(d.skills)],
      ["data/projects.json", "#projectsGrid", (d) => Site.renderProjects(d.projects)],
      ["data/education.json", "#timeline", (d) => Site.renderEducation(d.education)]
    ];
    try { Site.renderProfile(await Site.loadJSON("data/profile.json")); }
    catch (err) { console.warn(err); /* static About text in index.html stays */ }
    await Promise.all(jobs.map(async ([file, sel, fn]) => {
      try { fn(await Site.loadJSON(file)); }
      catch (err) { console.warn(err); loadError(qs(sel), file); }
    }));
  };
})();
