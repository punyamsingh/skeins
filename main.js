import {
  createIcons,
  Compass,
  Bookmark,
  ChartNoAxesColumn,
  Globe,
  ChevronDown,
  Link2,
  ArrowRight,
  Search,
  SlidersHorizontal,
  ArrowUpRight,
  Check,
} from "lucide";
import { landscape } from "./landscape.js";
const icons = {
  Compass,
  Bookmark,
  ChartNoAxesColumn,
  Globe,
  ChevronDown,
  Link2,
  ArrowRight,
  Search,
  SlidersHorizontal,
  ArrowUpRight,
  Check,
};
const directories = [
  [
    "Product Hunt",
    "producthunt.com",
    "Product discovery",
    "Launch a new product to early adopters, makers and tech enthusiasts.",
    "1234",
    "www.producthunt.com/posts/new",
  ],
  [
    "SaaSHub",
    "saashub.com",
    "Software",
    "Reach buyers comparing SaaS products and software alternatives.",
    "123",
    "www.saashub.com/submit",
  ],
  [
    "BetaList",
    "betalist.com",
    "Startups",
    "Find early users for a startup ahead of its public launch.",
    "4",
    "betalist.com/submit",
  ],
  [
    "AlternativeTo",
    "alternativeto.net",
    "Software",
    "Help people find your app when looking for alternatives to existing tools.",
    "123",
    "alternativeto.net",
  ],
  [
    "G2",
    "g2.com",
    "Reviews",
    "Build a business software profile where buyers research peer reviews.",
    "1",
    "www.g2.com/products/new",
  ],
  [
    "Capterra",
    "capterra.com",
    "Reviews",
    "List business software for teams comparing vendors and features.",
    "1",
    "www.capterra.com/vendors/",
  ],
  [
    "Futurepedia",
    "futurepedia.io",
    "AI tools",
    "Showcase an AI tool to professionals exploring new workflows.",
    "2",
    "www.futurepedia.io/submit-tool",
  ],
  [
    "Uneed",
    "uneed.best",
    "Product discovery",
    "Introduce a digital product to a community of makers and early users.",
    "1234",
    "www.uneed.best",
  ],
  [
    "Launching Next",
    "launchingnext.com",
    "Startups",
    "Share a new startup with readers following emerging companies.",
    "4",
    "www.launchingnext.com/submit/",
  ],
];
const $ = (s) => document.querySelector(s);
const cards = $("#cards"),
  profile = $("#profile"),
  details = $("#details"),
  search = $("[type=search]"),
  category = $("#category"),
  url = $("#find input"),
  fields = $("#profile form").elements;
$("#land").innerHTML = landscape();
const db = JSON.parse(
  localStorage.getItem("skeins-v1") ||
    '{"active":"","projects":{"":{"records":{}}}}',
);
let current = db.projects[db.active],
  page = "Discover";
function persist() {
  localStorage.setItem("skeins-v1", JSON.stringify(db));
  render();
}
function normalize(value, domain) {
  value = value.trim();
  const u = new URL(/^https?:\/\//i.test(value) ? value : "https://" + value);
  if (
    !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname) ||
    u.username ||
    u.password ||
    (value.includes("://") && !/^https?:\/\//i.test(value))
  )
    throw Error();
  if (
    domain &&
    (!(u.hostname === domain || u.hostname.endsWith("." + domain)) ||
      u.pathname === "/")
  )
    throw Error();
  return u.href;
}
function validate(input, domain) {
  try {
    return normalize(input.value, domain);
  } catch {
    input.setCustomValidity(
      domain
        ? "Enter a public listing page on " + domain
        : "Enter a website like example.com",
    );
    input.reportValidity();
  }
}
document.addEventListener("input", (e) => e.target.setCustomValidity(""));
const types = [
  "All products",
  "Business software",
  "AI tool",
  "Consumer app",
  "Early-stage startup",
];
types.forEach((label, i) => fields.kind.add(new Option(label, i)));
for (const item of new Set(["All categories", ...directories.map((d) => d[2])]))
  category.add(new Option(item, item));
function edit(site) {
  fields.site.setCustomValidity("");
  const p = db.projects[site] || {};
  fields.site.value = site;
  fields.site.defaultValue = site;
  fields.product.value =
    p.product ??
    (site ? new URL(site).hostname.replace(/^www\./, "").split(".")[0] : "");
  fields.kind.value = p.kind || "0";
  fields.description.value = p.description || "";
  profile.showModal();
}
$("#project").onclick = () => edit(db.active);
$("#find").onsubmit = (e) => {
  e.preventDefault();
  const site = validate(url);
  if (site) edit(site);
};
profile.querySelector("form").onsubmit = (e) => {
  e.preventDefault();
  const site = validate(fields.site);
  if (!site) return;
  if (db.projects[site] && site !== fields.site.defaultValue) {
    fields.site.value = site;
    fields.site.defaultValue = site;
    const existing = db.projects[site];
    for (const key of ["product", "kind", "description"])
      fields[key].value = existing[key];
    return;
  }
  current = db.projects[site] ??= { records: db.active ? {} : current.records };
  if (!db.active) db.projects[""].records = {};
  db.active = site;
  Object.assign(current, {
    product: fields.product.value,
    kind: fields.kind.value,
    description: fields.description.value,
  });
  profile.close();
  url.value = site;
  switchPage("Discover");
  persist();
};
$(".close").onclick = () => profile.close();
function switchPage(name) {
  page = name;
  category.selectedIndex = 0;
  search.value = "";
  render();
}
document
  .querySelectorAll("nav button")
  .forEach((b) => (b.onclick = () => switchPage(b.dataset.page)));
search.oninput = category.onchange = render;
function render() {
  $("#project span").textContent = db.active
    ? new URL(db.active).hostname
    : "My website";
  $("#hero").hidden = page !== "Discover";
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.classList.toggle("active", page === b.dataset.page));
  cards.replaceChildren();
  for (const d of directories) {
    const [name, domain, cat, desc, kinds] = d;
    const record = current.records[domain] || {};
    if (
      page === "Saved"
        ? !record.saved
        : page === "Tracker"
          ? !record.status
          : current.kind > 0 && !kinds.includes(current.kind)
    )
      continue;
    if (
      (category.selectedIndex && category.value !== cat) ||
      !d
        .slice(0, 4)
        .join(" ")
        .toLowerCase()
        .includes(search.value.trim().toLowerCase())
    )
      continue;
    const card = document.createElement("section");
    card.innerHTML = `<div class="row"><img width="44" height="44" src="/${domain}.png" alt=""><div><h3>${name}</h3><small>${domain}</small></div><button aria-label="Save ${name}" aria-pressed="${!!record.saved}"><i data-lucide="bookmark"></i></button></div><p>${desc}</p><div class="row"><small class="tag">${record.status || cat}</small><button>View details <i data-lucide="arrow-up-right"></i></button></div>`;
    card.querySelector("button").onclick = () => {
      record.saved = !record.saved;
      current.records[domain] = record;
      persist();
    };
    card.querySelector(".row:last-child button").onclick = () =>
      openDetails(d, record);
    cards.append(card);
  }
  $("main h2").innerHTML =
    (page === "Saved"
      ? "Saved directories"
      : page === "Tracker"
        ? "Submission tracker"
        : current.kind > 0
          ? "Matching directories"
          : "All directories") +
    " <small>" +
    cards.childElementCount +
    "</small>";
  if (!cards.childElementCount)
    cards.innerHTML =
      "<p>" +
      (search.value || category.selectedIndex
        ? "Try another search or category."
        : page === "Saved"
          ? "Bookmark directories in Discover to see them here."
          : "Update a directory’s status in View details to start tracking.") +
      "</p>";
  createIcons({ icons });
}
function openDetails([name, domain, cat, desc, kinds, path], record) {
  details.innerHTML = `<form><h2>${name}</h2><p>${desc} Check eligibility and fees before submitting.</p>
<a href="https://${path}" target="_blank" rel="noopener noreferrer">Open directory ↗</a>
<label>Listing draft<textarea readonly rows="4"></textarea></label><button type="button" id="copy">Copy draft</button>
<label>Manual status<select><option value="">Untracked</option><option>Planned</option><option>Submitted</option><option>Live</option><option>Declined</option></select></label>
<label>Listing URL<input placeholder="${domain}/…"></label><small>Live links are self-reported.</small>
<div class="actions"><button type="button" class="close">Cancel</button><button class="primary">Save progress</button></div></form>`;
  const draft = $("#details textarea"),
    status = $("#details select"),
    link = $("#details input");
  draft.value = [current.product, db.active, current.description]
    .filter(Boolean)
    .join("\n");
  if (!db.active) {
    draft.parentElement.hidden = true;
    $("#copy").textContent = "Add website to start";
    $("#details .primary").disabled = true;
  }
  $("#copy").onclick = async (e) => {
    if (!db.active) {
      details.close();
      edit("");
      return;
    }
    const b = e.currentTarget;
    try {
      await navigator.clipboard.writeText(draft.value);
      b.textContent = "Copied";
    } catch {
      draft.select();
      b.textContent = "Use Ctrl/Cmd + C";
    }
  };
  status.value = record.status || "";
  link.value = record.link || "";
  $("#details .close").onclick = () => details.close();
  $("#details form").onsubmit = (e) => {
    e.preventDefault();
    if (!db.active) return;
    const listing =
      link.value || status.value === "Live" ? validate(link, domain) : "";
    if (listing === undefined) return;
    current.records[domain] = {
      ...record,
      status: status.value,
      link: listing,
    };
    details.close();
    persist();
  };
  details.showModal();
}
url.value = db.active;
render();
