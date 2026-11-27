// HTML for every page, built from the deal data. Every value is escaped
// before it goes into the page, so a deal's text can never break the markup.

import { CHECKED_LABEL } from "./data.js";
import { VERDICT_LABEL, categoriesOf, percentOff, storesOf } from "./filters.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function money(n) {
  return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
}

function checkTime(iso) {
  return (
    new Date(iso).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }) + " UTC"
  );
}

function verdictChip(verdict) {
  return `<span class="verdict verdict-${verdict}">${escape(VERDICT_LABEL[verdict])}</span>`;
}

function dealCard(d) {
  return `<article class="card">
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="meta"><span class="store">${escape(d.store)}</span> · ${escape(d.category)}</p>
  <p class="prices"><span class="now">${money(d.price)}</span> <s>${money(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p>${verdictChip(d.verdict)}</p>
  <p class="checked">Checked ${checkTime(d.checked)}</p>
  <p><a class="buy" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} ↗</a></p>
</article>`;
}

function filterBar(deals, filters) {
  const cats = categoriesOf(deals);
  const stores = storesOf(deals);
  const chips = [`<a class="chip${!filters.cat ? " on" : ""}" href="#/?sort=${encodeURIComponent(filters.sort)}">All</a>`]
    .concat(
      cats.map(
        (c) =>
          `<a class="chip${filters.cat === c ? " on" : ""}" href="#/?cat=${encodeURIComponent(c)}&sort=${encodeURIComponent(filters.sort)}">${escape(c)}</a>`,
      ),
    )
    .join(" ");
  return `<section class="filters" aria-label="Search and filters">
  <p class="search-row"><label>Search deals <input id="q" type="search" value="${escape(filters.q ?? "")}" placeholder="Try “TV”, “LEGO”, “Sony”…"></label></p>
  <p class="chips">${chips}</p>
  <p class="selects">
    <label>Store
      <select id="store">
        <option value="">All stores</option>
        ${stores.map((s) => `<option${filters.store === s ? " selected" : ""}>${escape(s)}</option>`).join("")}
      </select>
    </label>
    <label>Min. discount
      <select id="minOff">
        <option value="0"${filters.minOff === "0" ? " selected" : ""}>Any</option>
        <option value="25"${filters.minOff === "25" ? " selected" : ""}>25% off or more</option>
        <option value="40"${filters.minOff === "40" ? " selected" : ""}>40% off or more</option>
        <option value="50"${filters.minOff === "50" ? " selected" : ""}>50% off or more</option>
      </select>
    </label>
    <label>Verdict
      <select id="verdict">
        <option value="">Any verdict</option>
        <option value="new-low"${filters.verdict === "new-low" ? " selected" : ""}>New low</option>
        <option value="strong"${filters.verdict === "strong" ? " selected" : ""}>Strong price</option>
        <option value="routine"${filters.verdict === "routine" ? " selected" : ""}>Routine sale</option>
      </select>
    </label>
    <label>Sort by
      <select id="sort">
        <option value="discount"${filters.sort === "discount" ? " selected" : ""}>Biggest discount</option>
        <option value="verdict"${filters.sort === "verdict" ? " selected" : ""}>Best verdict first</option>
        <option value="price-asc"${filters.sort === "price-asc" ? " selected" : ""}>Lowest price</option>
        <option value="price-desc"${filters.sort === "price-desc" ? " selected" : ""}>Highest price</option>
      </select>
    </label>
  </p>
</section>`;
}

export function listView(deals, shown, filters, counts) {
  return `<h1>Black Friday deals — ${shown.length} of ${deals.length}</h1>
<p class="standfirst">Checked ${escape(CHECKED_LABEL)}. ${counts["new-low"]} new lows, ${counts.strong} strong prices, ${counts.routine} routine sales. Discounts are computed from the two prices shown.</p>
${filterBar(deals, filters)}
${shown.length === 0 ? '<p class="empty">No deal matches those filters. <a href="#/">Clear everything</a>.</p>' : `<div class="grid">${shown.map(dealCard).join("")}</div>`}`;
}

export function dealView(d) {
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <h1>${escape(d.title)}</h1>
  <p class="meta"><span class="store">${escape(d.store)}</span> · ${escape(d.category)}</p>
  <p class="prices big"><span class="now">${money(d.price)}</span> <s>${money(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save-line">You save ${money(Math.round((d.was - d.price) * 100) / 100)} off the usual price.</p>
  <section class="verdict-box verdict-${d.verdict}">
    <h2>Is it really a deal? ${escape(VERDICT_LABEL[d.verdict])}</h2>
    <p>${escape(d.evidence)}</p>
  </section>
  ${d.alsoAt ? `<p class="also">${escape(d.alsoAt)}</p>` : ""}
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${money(d.price)}</dd>
    <dt>Usual price</dt><dd>${money(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off</dd>
    <dt>Price checked</dt><dd>${checkTime(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="buy big" href="${escape(d.url)}" rel="noopener">View it at ${escape(d.store)} ↗</a></p>
  <p class="note">Prices move all day on Black Friday. The price above is what the source showed when it was checked — confirm it on the store page before you buy.</p>
</article>`;
}

export function missingView() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
