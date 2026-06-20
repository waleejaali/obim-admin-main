export function formatCount(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(value);
}

export function formatCurrency(value: number): string {
  return `$ ${value.toLocaleString()}`;
}

export function formatDate(value?: string): { date: string; time: string } {
  if (!value) return { date: "—", time: "" };
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return { date: "—", time: "" };
  const date = d.toISOString().slice(0, 10);
  const time = d.toTimeString().slice(0, 8);
  return { date, time };
}

export function filterBySearch<T>(
  items: T[],
  search: string,
  getValues: (item: T) => (string | number | undefined | null)[],
): T[] {
  const q = search.trim().toLowerCase();
  if (!q) return items;
  return items.filter((item) =>
    getValues(item).some((v) => String(v ?? "").toLowerCase().includes(q)),
  );
}
