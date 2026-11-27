// Pure filter and sort logic for the deal list. No DOM in here, so the rules
// are the same wherever the list is shown: the home list, a category view,
// or a filtered screenshot.

export const VERDICT_RANK = { "new-low": 0, strong: 1, routine: 2 };

export const VERDICT_LABEL = {
  "new-low": "New low",
  strong: "Strong price",
  routine: "Routine sale",
};

export function categoriesOf(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function storesOf(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function applyFilters(deals, filters) {
  const q = (filters.q ?? "").trim().toLowerCase();
  const minOff = Number(filters.minOff ?? 0);
  return deals.filter((d) => {
    if (q !== "" && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (filters.cat && d.category !== filters.cat) return false;
    if (filters.store && d.store !== filters.store) return false;
    if (filters.verdict && d.verdict !== filters.verdict) return false;
    if (percentOff(d) < minOff) return false;
    return true;
  });
}

export function sortDeals(deals, sort) {
  const rows = [...deals];
  if (sort === "price-asc") rows.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") rows.sort((a, b) => b.price - a.price);
  else if (sort === "verdict")
    rows.sort((a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || percentOff(b) - percentOff(a));
  else rows.sort((a, b) => percentOff(b) - percentOff(a) || a.price - b.price);
  return rows;
}

// The sort orders the list view offers, in menu order.
export const SORT_OPTIONS = [
  { value: "discount", label: "Biggest discount" },
  { value: "verdict", label: "Best verdict first" },
  { value: "price-asc", label: "Lowest price" },
  { value: "price-desc", label: "Highest price" },
];

export function countByVerdict(deals) {
  const counts = { "new-low": 0, strong: 0, routine: 0 };
  for (const d of deals) counts[d.verdict] += 1;
  return counts;
}
