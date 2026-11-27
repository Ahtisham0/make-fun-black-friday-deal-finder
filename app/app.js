// Bargain Beacon — renders the checked deals, with search and filters.
// Everything on the page comes from deals.js; nothing is fetched at run time.
import { deals, CHECKED_AT } from "./deals.js";

const money = (n) => "$" + n.toFixed(2).replace(/\.00$/, "");
const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const VERDICT_LABEL = { "new-low": "NEW LOW", strong: "STRONG", routine: "ROUTINE" };
const VERDICT_WORD = {
  "new-low": "Lowest price ever tracked",
  strong: "Deep cut, near its best price",
  routine: "A real but modest cut",
};

const grid = document.getElementById("grid");
const countEl = document.getElementById("count");
const emptyEl = document.getElementById("empty");
const qEl = document.getElementById("q");
const catEl = document.getElementById("cat");
const storeEl = document.getElementById("store");
const minOffEl = document.getElementById("minoff");
const sortEl = document.getElementById("sort");

function fillSelect(el, values) {
  for (const v of values) {
    const o = document.createElement("option");
    o.value = v;
    o.textContent = v;
    el.appendChild(o);
  }
}
fillSelect(catEl, [...new Set(deals.map((d) => d.cat))].sort());
fillSelect(storeEl, [...new Set(deals.map((d) => d.store))].sort());

// Header stats, computed from the same data the grid shows.
const avgPct = Math.round(deals.reduce((s, d) => s + pctOff(d), 0) / deals.length);
const biggest = deals.reduce((a, b) => (saved(a) >= saved(b) ? a : b));
document.getElementById("stat-avg").textContent = avgPct + "%";
document.getElementById("stat-max").textContent = money(saved(biggest));
document.getElementById("stat-lows").textContent = String(
  deals.filter((d) => d.verdict === "new-low").length,
);

// Top pick: the biggest percentage cut among the new lows.
const pick = deals
  .filter((d) => d.verdict === "new-low")
  .reduce((a, b) => (pctOff(a) >= pctOff(b) ? a : b));
document.getElementById("top-pick").innerHTML =
  '<p class="pick-label">Top pick — biggest new-low cut</p>' +
  "<h2>" + pick.title + "</h2>" +
  '<p class="prices"><b>' + money(pick.price) + "</b><s>" + money(pick.was) + "</s>" +
  '<span class="off">' + pctOff(pick) + "% off</span>" +
  '<span class="save">Save ' + money(saved(pick)) + "</span></p>" +
  "<p>" + pick.note + " At " + pick.store + ", checked 27 Nov 2026, 09:15 UTC.</p>" +
  '<a class="store-link" href="' + pick.url + '" target="_blank" rel="noopener">View at ' + pick.store + " &rarr;</a>";

function card(d) {
  const el = document.createElement("article");
  el.className = "card";
  el.innerHTML =
    '<p class="meta"><span>' + d.cat + "</span><span>" + d.store + "</span></p>" +
    "<h3>" + d.title + "</h3>" +
    '<p class="prices"><b>' + money(d.price) + "</b><s>" + money(d.was) + "</s>" +
    '<span class="off">' + pctOff(d) + "% off</span></p>" +
    '<p class="save">You save ' + money(saved(d)) + "</p>" +
    '<p class="verdict"><span class="badge ' + d.verdict + '">' + VERDICT_LABEL[d.verdict] + "</span>" +
    VERDICT_WORD[d.verdict] + ". " + d.note + "</p>" +
    '<p class="source">Checked 27 Nov 2026, 09:15 UTC · Source: ' + d.source + "</p>" +
    '<a class="store-link" href="' + d.url + '" target="_blank" rel="noopener">View at ' + d.store + " &rarr;</a>";
  return el;
}

function currentDeals() {
  const q = qEl.value.trim().toLowerCase();
  const cat = catEl.value;
  const store = storeEl.value;
  const min = Number(minOffEl.value);
  let list = deals.filter(
    (d) =>
      (!q || (d.title + " " + d.store + " " + d.cat).toLowerCase().includes(q)) &&
      (!cat || d.cat === cat) &&
      (!store || d.store === store) &&
      pctOff(d) >= min,
  );
  const sort = sortEl.value;
  if (sort === "pct") list.sort((a, b) => pctOff(b) - pctOff(a));
  else if (sort === "save") list.sort((a, b) => saved(b) - saved(a));
  else if (sort === "low") list.sort((a, b) => a.price - b.price);
  else list.sort((a, b) => a.title.localeCompare(b.title));
  return list;
}

function render() {
  const list = currentDeals();
  grid.replaceChildren(...list.map(card));
  countEl.textContent =
    list.length + (list.length === 1 ? " deal" : " deals") + " · checked " + CHECKED_AT.slice(0, 10);
  emptyEl.hidden = list.length > 0;
}

for (const el of [qEl, catEl, storeEl, minOffEl, sortEl]) {
  el.addEventListener("input", render);
}
render();
