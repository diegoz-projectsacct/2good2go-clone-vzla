/** Page numbers to show: first, last, current ±1, with "…" gaps in between. */
export function pageList(page: number, pages: number): (number | "…")[] {
  const keep = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
  const out: (number | "…")[] = [];
  let prev = 0;
  for (const p of Array.from(keep).sort((a, b) => a - b)) {
    if (p - prev > 1) out.push("…");
    out.push(p);
    prev = p;
  }
  return out;
}

/** Reads ?page= and ?size= safely: page ≥ 1, size a multiple of `step` capped at `max`. */
export function readPaging(sp: { page?: string; size?: string }, step = 25, max = 500) {
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const rawSize = Number.parseInt(sp.size ?? String(step), 10) || step;
  const size = Math.min(max, Math.max(step, Math.ceil(rawSize / step) * step));
  return { page, size, skip: (page - 1) * size, take: size };
}
