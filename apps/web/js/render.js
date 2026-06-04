/** @typedef {import('../../../packages/shared/src/schema.ts').Portfolio} Portfolio */

/**
 * @param {Portfolio} portfolio
 */
export function renderPortfolio(portfolio) {
  const { profile } = portfolio;

  document.title = `${profile.name} — Portfolio`;
  setMetaDescription(profile.summary);

  setText("[data-site-logo]", initials(profile.name));
  setCvLinks(profile.cvUrl);

  renderHero(profile);
  renderAbout(profile);
  renderMetrics(portfolio.metrics);
  renderExperience(portfolio.experience);
  renderProjects(portfolio.projects);
  renderSkills(portfolio.skills);
  renderContact(profile);

  setText("[data-footer-name]", profile.name);
}

function setMetaDescription(text) {
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", text);
}

function setText(selector, text) {
  document.querySelectorAll(selector).forEach((el) => {
    el.textContent = text;
  });
}

function setCvLinks(url) {
  const href = resolvePublicUrl(url);
  document.querySelectorAll("[data-cv-link]").forEach((el) => {
    el.setAttribute("href", href);
  });
}

function resolvePublicUrl(url) {
  if (!url || /^https?:\/\//i.test(url)) return url;
  const base = import.meta.env.BASE ?? "/";
  const path = url.startsWith("/") ? url.slice(1) : url;
  return `${base}${path}`;
}

/**
 * @param {Portfolio["profile"]} profile
 */
function renderHero(profile) {
  const location = profile.location ?? "Istanbul, Turkey";
  setText("[data-hero-eyebrow]", `${location} · Computer Engineering`);

  const titleEl = document.querySelector("[data-hero-title]");
  if (titleEl) titleEl.innerHTML = formatTagline(profile.tagline);

  setText("[data-hero-lead]", `${profile.name} — ${profile.summary}`);
  setText("[data-hero-name]", profile.name);

  const roleShort = profile.role.includes("·") ? profile.role.split("·").slice(1).join("·").trim() : profile.role;
  setText("[data-hero-role]", roleShort || "AI/ML · Fullstack");
}

function formatTagline(tagline) {
  const trimmed = tagline.trim();
  const match = trimmed.match(/^(.+?)\s+(\S+)\.?$/);
  if (!match) return escapeHtml(trimmed);

  const [, lead, lastWord] = match;
  return `${escapeHtml(lead)}<br /><em>${escapeHtml(lastWord)}</em>.`;
}

/**
 * @param {Portfolio["profile"]} profile
 */
function renderAbout(profile) {
  setText("[data-about-heading]", profile.aboutHeading ?? "About");
  setText("[data-photo-initials]", initials(profile.name));

  const textEl = document.querySelector("[data-about-text]");
  if (textEl) {
    textEl.innerHTML = profile.about
      .split("\n\n")
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join("");

    if (profile.highlight) {
      textEl.innerHTML += `<p class="about-note">${escapeHtml(profile.highlight)}</p>`;
    }
  }
}

/**
 * @param {Portfolio["metrics"]} metrics
 */
function renderMetrics(metrics) {
  const row = document.querySelector("[data-metrics]");
  if (!row) return;

  row.innerHTML = metrics
    .map(
      (metric) => `
    <div class="surface-card metric-card reveal-on-scroll">
      <p class="metric-value">${escapeHtml(metric.value)}</p>
      <p class="metric-label">${escapeHtml(metric.label)}</p>
    </div>`
    )
    .join("");
}

/**
 * @param {Portfolio["experience"]} items
 */
function renderExperience(items) {
  const list = document.querySelector("[data-experience]");
  if (!list) return;

  list.innerHTML = items
    .map(
      (item) => `
    <li class="timeline-item reveal-on-scroll">
      <time class="timeline-date">${escapeHtml(item.period)}</time>
      <div class="timeline-body">
        <h3>${escapeHtml(item.title)}</h3>
        ${item.organization ? `<p class="timeline-org">${escapeHtml(item.organization)}</p>` : ""}
        <p class="timeline-desc">${escapeHtml(item.description)}</p>
      </div>
    </li>`
    )
    .join("");
}

/**
 * @param {Portfolio["projects"]} projects
 */
function renderProjects(projects) {
  const grid = document.querySelector("[data-projects]");
  if (!grid) return;

  grid.innerHTML = projects
    .map(
      (project) => `
    <li class="project-card reveal-on-scroll">
      <article>
        <div class="project-meta">
          <span class="project-type">${escapeHtml(project.type)}</span>
          <span class="project-year">${escapeHtml(project.year)}</span>
        </div>
        <h3 class="project-name">${escapeHtml(project.title)}</h3>
        <p class="project-desc">${escapeHtml(project.description)}</p>
        <ul class="project-tags" aria-label="Technologies">
          ${project.tags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join("")}
        </ul>
        <span class="project-hover" aria-hidden="true">View details →</span>
      </article>
    </li>`
    )
    .join("");
}

/**
 * @param {Portfolio["skills"]} skills
 */
function renderSkills(skills) {
  const grid = document.querySelector("[data-skills]");
  if (!grid) return;

  grid.innerHTML = skills
    .map(
      (skill) => `
    <li class="skill-group reveal-on-scroll">
      <h3>${escapeHtml(skill.group)}</h3>
      <p>${escapeHtml(skill.items.join(" · "))}</p>
    </li>`
    )
    .join("");
}

/**
 * @param {Portfolio["profile"]} profile
 */
function renderContact(profile) {
  setText("[data-contact-lead]", profile.contactLead ?? "Let's build something.");

  const list = document.querySelector("[data-contact-links]");
  if (!list) return;

  const linkedinLabel = profile.linkedin.replace(/^https?:\/\/(www\.)?/, "");
  const githubLabel = profile.github.replace(/^https?:\/\/(www\.)?/, "");

  list.innerHTML = `
    <li><a href="mailto:${encodeURIComponent(profile.email)}">${escapeHtml(profile.email)}</a></li>
    <li><a href="${escapeAttr(profile.linkedin)}" target="_blank" rel="noreferrer noopener">${escapeHtml(linkedinLabel)}</a></li>
    <li><a href="${escapeAttr(profile.github)}" target="_blank" rel="noreferrer noopener">${escapeHtml(githubLabel)}</a></li>`;
}

function initials(name) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("'", "&#39;");
}
