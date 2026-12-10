// Renders projects (projects.js) and skills (skills.js), and handles
// page behaviour: tab navigation, scroll reveal, cursor glow.

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Inline icons for skills that skill-icons doesn't have.
// Matches the skill-icons dark style: 48x48 rounded square, #242938 background.
const CUSTOM_SKILL_ICONS = {
  prompt: `
    <svg class="skill-icon" width="48" height="48" viewBox="0 0 48 48" role="img" aria-label="Prompt Engineering icon">
      <defs>
        <linearGradient id="prompt-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#4f8cff"/>
          <stop offset="1" stop-color="#8b5cf6"/>
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="11" fill="#242938"/>
      <path d="M13 15.5a3 3 0 013-3h16a3 3 0 013 3v11a3 3 0 01-3 3h-9l-6 5v-5h-1a3 3 0 01-3-3z"
            fill="none" stroke="url(#prompt-grad)" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M24 16.5l1.3 3.2 3.2 1.3-3.2 1.3-1.3 3.2-1.3-3.2-3.2-1.3 3.2-1.3z" fill="url(#prompt-grad)"/>
    </svg>`,
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function createLink(url, label, className) {
  const a = el("a", className, label);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  return a;
}

/* ---------- Projects ---------- */
function createProjectCard(project, index) {
  const card = el("article", "project-card reveal");
  card.style.setProperty("--delay", `${index * 0.06}s`);

  const head = el("div", "project-head");
  head.appendChild(el("h3", "", project.title));
  if (project.repo) {
    const gh = createLink(project.repo, "", "icon-link");
    gh.setAttribute("aria-label", `${project.title} on GitHub`);
    gh.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-github"/></svg>';
    head.appendChild(gh);
  }
  card.appendChild(head);

  card.appendChild(el("p", "", project.description));

  if (project.tags && project.tags.length) {
    const tagList = el("ul", "tags");
    project.tags.forEach((tag) => tagList.appendChild(el("li", "", tag)));
    card.appendChild(tagList);
  }

  const links = el("div", "project-links");
  if (project.repo) links.appendChild(createLink(project.repo, "Source"));
  if (project.demo) links.appendChild(createLink(project.demo, "Live Demo"));
  if (links.children.length) card.appendChild(links);

  return card;
}

function renderProjects() {
  const container = document.getElementById("project-list");
  if (typeof projects === "undefined" || !projects.length) {
    container.textContent = "Projects coming soon.";
    return;
  }
  projects.forEach((p, i) => container.appendChild(createProjectCard(p, i)));
}

/* ---------- Skills ---------- */
function createSkillCard(skill, index) {
  const card = el("li", "skill-card reveal");
  card.style.setProperty("--delay", `${index * 0.04}s`);

  if (CUSTOM_SKILL_ICONS[skill.icon]) {
    card.insertAdjacentHTML("beforeend", CUSTOM_SKILL_ICONS[skill.icon]);
  } else {
    const img = document.createElement("img");
    img.className = "skill-icon";
    img.src = `https://skillicons.dev/icons?i=${encodeURIComponent(skill.icon)}&theme=dark`;
    img.width = 48;
    img.height = 48;
    img.loading = "lazy";
    img.alt = `${skill.name} logo`;
    card.appendChild(img);
  }

  card.appendChild(el("span", "skill-name", skill.name));
  if (skill.category) card.appendChild(el("span", "skill-category", skill.category));
  return card;
}

function renderSkills() {
  const container = document.getElementById("skill-list");
  if (!container || typeof skills === "undefined") return;
  skills.forEach((s, i) => container.appendChild(createSkillCard(s, i)));
}

/* ---------- Tabs: one section visible at a time ---------- */
// Replaces the old scroll-based highlighting. The URL hash (#about, #projects…)
// decides which tab is open, so shared links and the Back button both work.
function setupTabs() {
  const panels = [...document.querySelectorAll(".tab-panel")];
  const tabNav = document.querySelector(".tab-nav"); // the tab row in the top bar
  const navLinks = [...tabNav.querySelectorAll("a")];
  const tabIds = panels.map((p) => p.id);
  const DEFAULT_TAB = "about"; // opened when the URL has no (valid) hash

  // We put the page at the top ourselves on every tab change, so stop the
  // browser from restoring old scroll positions on Back/Forward.
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  // "#projects" -> "projects"; anything unknown falls back to About.
  const tabFromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    return tabIds.includes(id) ? id : DEFAULT_TAB;
  };

  // "instant" overrides the CSS scroll-behavior: smooth, so the new tab
  // starts at the top immediately instead of sliding up during the fade.
  // (Very old browsers reject "instant", so fall back to the plain form.)
  const toTop = () => {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    } catch {
      window.scrollTo(0, 0);
    }
  };

  let current = null;

  function showTab(id) {
    if (id === current) return; // already open: nothing to do
    current = id;

    // Show only the matching panel; adding .is-active also replays the CSS fade.
    panels.forEach((panel) => panel.classList.toggle("is-active", panel.id === id));

    // Highlight the matching nav link; aria-current tells screen readers which one is open.
    navLinks.forEach((a) => {
      const isActive = a.getAttribute("href") === `#${id}`;
      a.classList.toggle("active", isActive);
      if (isActive) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });

    // On phones the tab row scrolls sideways: slide it so the active tab is
    // centred and never hidden off the edge. (Only moves the tab row, not the page.)
    const activeLink = navLinks.find((a) => a.classList.contains("active"));
    if (activeLink && tabNav.scrollWidth > tabNav.clientWidth) {
      const navBox = tabNav.getBoundingClientRect();
      const linkBox = activeLink.getBoundingClientRect();
      tabNav.scrollLeft += linkBox.left - navBox.left - (navBox.width - linkBox.width) / 2;
    }

    toTop();
  }

  // Any in-page link to a tab (sidebar nav, logo, "Related" links in Focus
  // Areas) switches tabs instead of jumping to the section.
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href").slice(1);
    if (!tabIds.includes(id)) return; // not a tab link: leave it alone

    e.preventDefault(); // skip the browser's own jump-to-anchor scroll
    if (id !== current) {
      // pushState updates the URL and adds a history entry for the Back button
      history.pushState(null, "", `#${id}`);
    }
    showTab(id);
    toTop(); // also scroll up when the clicked tab is already open
  });

  // Back/Forward buttons and hash edits in the address bar.
  window.addEventListener("popstate", () => showTab(tabFromHash()));
  window.addEventListener("hashchange", () => showTab(tabFromHash()));

  // First load: open the tab from the URL (e.g. a shared …/#projects link) or About.
  showTab(tabFromHash());

  // The browser may still try to jump to the #section once the page has
  // loaded; keep the page at the top instead.
  window.addEventListener("load", toTop, { once: true });
}

/* ---------- Scroll reveal ---------- */
function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
  );
  items.forEach((item) => observer.observe(item));
}

/* ---------- Cursor glow (desktop with a mouse only) ---------- */
function setupCursorGlow() {
  const glow = document.querySelector(".cursor-glow");
  const desktop = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
  if (!glow || prefersReducedMotion) return;

  let frame = null;
  window.addEventListener(
    "pointermove",
    (e) => {
      if (!desktop.matches) return;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        glow.style.setProperty("--x", `${e.clientX}px`);
        glow.style.setProperty("--y", `${e.clientY}px`);
        glow.classList.add("on");
        frame = null;
      });
    },
    { passive: true }
  );
  document.documentElement.addEventListener("pointerleave", () => glow.classList.remove("on"));
}

document.getElementById("year").textContent = new Date().getFullYear();
renderProjects();
renderSkills();
setupTabs(); // tab navigation (replaces the old scroll-spy setupActiveNav)
setupReveal();
setupCursorGlow();
