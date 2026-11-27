// DealSleuth: a working deal finder on hash routes. The list reads its
// filters from the hash, so every view — a category, a store, a search — is
// a link you can open, share and screenshot.
//
//   #/                              the full list, biggest discount first
//   #/?cat=TVs&sort=price-asc      the list, filtered and sorted
//   #/deal/<id>                    one deal, with its verdict and sources
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CHECKED_LABEL, deals } from "./data.js";
import { SORT_OPTIONS, applyFilters, countByVerdict, sortDeals } from "./filters.js";
import { dealView, listView, missingView } from "./views.js";

const app = document.getElementById("app");

function readHash() {
  const raw = location.hash.replace(/^#/, "");
  const [path, query] = raw.split("?");
  const params = new URLSearchParams(query ?? "");
  return {
    path,
    q: params.get("q") ?? "",
    cat: params.get("cat") ?? "",
    store: params.get("store") ?? "",
    minOff: params.get("minOff") ?? "0",
    verdict: params.get("verdict") ?? "",
    sort: params.get("sort") ?? "discount",
  };
}

function writeHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat) params.set("cat", state.cat);
  if (state.store) params.set("store", state.store);
  if (state.minOff !== "0") params.set("minOff", state.minOff);
  if (state.verdict) params.set("verdict", state.verdict);
  if (state.sort !== "discount") params.set("sort", state.sort);
  const next = `#/${params.toString() ? `?${params}` : ""}`;
  if (location.hash !== next) location.hash = next;
}

function render() {
  window.__shotReady = false;
  const state = readHash();
  const match = state.path.match(/^\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | DealSleuth`;
    app.innerHTML = found ? dealView(found) : missingView();
  } else {
    const filters = { q: state.q, cat: state.cat, store: state.store, minOff: state.minOff, verdict: state.verdict, sort: state.sort };
    const shown = sortDeals(applyFilters(deals, filters), state.sort);
    const sortLabel = (SORT_OPTIONS.find((o) => o.value === state.sort) ?? SORT_OPTIONS[0]).label;
    document.title = `DealSleuth — ${shown.length} Black Friday deals (${sortLabel.toLowerCase()})`;
    app.innerHTML = listView(deals, shown, filters, countByVerdict(deals));
    const search = app.querySelector("#q");
    search.addEventListener("input", () => {
      writeHash({ ...state, q: search.value });
    });
    for (const [id, key] of [["store", "store"], ["minOff", "minOff"], ["verdict", "verdict"], ["sort", "sort"]]) {
      app.querySelector(`#${id}`).addEventListener("change", (event) => {
        writeHash({ ...state, [key]: event.target.value });
      });
    }
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();

// Keep the checked time visible to anyone reading the page source.
console.log(`DealSleuth: ${deals.length} deals, checked ${CHECKED_LABEL}.`);
