import { projects, skills, modules, experience } from "./data.js";
const $ = (s) => document.querySelector(s);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const preview = (p) => {
  const v = el("div", "preview " + p.type);
  v.setAttribute("aria-hidden", "true");
  const top = el("div", "preview-top", "● ● ●   /  " + p.type.toUpperCase());
  v.append(top);
  const inner = el("div", "preview-inner");
  if (p.type === "api" || p.type === "orders") {
    [
      "GET    /" + (p.type === "orders" ? "orders" : "products"),
      "200 OK   application/json",
      '{  "status": "ready"  }',
    ].forEach((x, i) => inner.append(el("div", "code-line line" + i, x)));
  } else if (p.type === "weather") {
    inner.append(
      el("div", "weather-icon", "☀"),
      el("div", "mock-title", "Weather interface"),
      el("div", "mock-sub", "City search / forecast"),
    );
  } else {
    inner.append(
      el(
        "div",
        "mock-title",
        p.type === "shop" ? "Product collection" : "Workspace",
      ),
    );
    const blocks = el("div", "mock-blocks");
    for (let i = 0; i < 3; i++) blocks.append(el("div"));
    inner.append(blocks);
  }
  v.append(
    inner,
    el("div", "preview-label", "CONCEPT PREVIEW / NOT A SCREENSHOT"),
  );
  return v;
};
function render(category = "All") {
  const grid = $("#projects");
  grid.replaceChildren();
  for (const p of projects.filter(
    (p) => category === "All" || p.category === category,
  )) {
    const card = el("article", "project");
    const body = el("div", "project-body");
    body.append(
      el("p", "project-meta", p.category + " / " + p.status),
      el("h3", "", p.title),
      el("p", "project-desc", p.description),
    );
    const tags = el("div", "tags");
    p.stack.forEach((s) => tags.append(el("span", "", s)));
    const button = el("button", "case-link", "View case study ↗");
    button.addEventListener("click", () => openProject(p));
    body.append(tags, button);
    card.append(preview(p), body);
    grid.append(card);
  }
  if (!grid.children.length)
    grid.append(
      el("p", "empty", "No projects published in this category yet."),
    );
}
for (const category of [
  "All",
  "Frontend",
  "Backend",
  "Full-Stack",
  "AI & Automation",
]) {
  const b = el("button", "filter", category);
  b.setAttribute("aria-pressed", String(category === "All"));
  b.onclick = () => {
    document
      .querySelectorAll(".filter")
      .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    render(category);
  };
  $("#filters").append(b);
}
render();
function openProject(p) {
  const d = $("#detail-content");
  d.replaceChildren(
    el("p", "eyebrow", p.category + " / " + p.status),
    el("h2", "", p.title),
    el("p", "", p.description),
    el("h3", "", "Implementation highlights"),
  );
  const list = el("ul");
  p.features.forEach((f) => list.append(el("li", "", f)));
  d.append(
    list,
    el("h3", "", "Technology stack"),
    el("p", "", p.stack.join(" · ")),
    el("h3", "", "Learning focus"),
    el("p", "", p.lesson),
  );
  if (p.url) {
    const a = el("a", "textlink", "Live portfolio ↗");
    a.href = p.url;
    a.target = "_blank";
    a.rel = "noopener";
    d.append(a);
  }
  $("#detail").showModal();
}
$("#close").onclick = () => $("#detail").close();
$("#detail").addEventListener("click", (e) => {
  if (e.target === $("#detail")) $("#detail").close();
});
for (const [title, status, items] of skills) {
  const group = el("div", "skill-group");
  group.append(el("h3", "", title), el("p", "eyebrow", status));
  const tags = el("div", "tags");
  items.forEach((s) => tags.append(el("span", "", s)));
  group.append(tags);
  $("#skills").append(group);
}
for (const [n, title, status, desc] of modules) {
  const d = el("details", "module");
  const s = el("summary");
  s.append(
    el("span", "module-num", n),
    el("span", "", title),
    el("small", "", status),
  );
  d.append(s, el("p", "", desc));
  $("#modules").append(d);
}
for (const [date, title, company, desc] of experience) {
  const row = el("article", "timeline-row");
  const info = el("div");
  info.append(
    el("h3", "", title),
    el("p", "company", company),
    el("p", "", desc),
  );
  row.append(el("div", "eyebrow", date), info);
  $("#experience").append(row);
}
$("#theme").onclick = () => {
  const t =
    document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem("theme", t);
  } catch {}
};
const menu = $("#menu");
menu.onclick = () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  menu.setAttribute("aria-expanded", String(open));
  $("#nav").classList.toggle("open", open);
};
$("#nav").addEventListener("click", (e) => {
  if (e.target.tagName === "A") {
    menu.setAttribute("aria-expanded", "false");
    $("#nav").classList.remove("open");
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    menu.setAttribute("aria-expanded", "false");
    $("#nav").classList.remove("open");
  }
});
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText("hnz.syed001@gmail.com");
    $("#copy-status").textContent = "Email copied.";
  } catch {
    $("#copy-status").textContent = "Email: hnz.syed001@gmail.com";
  }
};
$("#year").textContent = new Date().getFullYear();
const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        document
          .querySelectorAll("#nav a")
          .forEach((a) =>
            a.classList.toggle("active", a.hash === "#" + e.target.id),
          );
      }
    }),
  { rootMargin: "-20% 0px -55% 0px" },
);
document
  .querySelectorAll("main section[id]")
  .forEach((s) => observer.observe(s));
