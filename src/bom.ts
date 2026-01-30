import type { Diagram, DiagramNode } from "./model";

export type BomRow = { item: string; type: string; qty: number; details: string };

function summarizeNode(n: DiagramNode): string {
  const entries = Object.entries(n.props || {});
  if (!entries.length) return "";
  return entries.map(([k,v]) => `${k}=${v}`).join("; ");
}

export function buildBom(diagram: Diagram): BomRow[] {
  const counts = new Map<string, { type: string; qty: number; details: string }>();

  for (const n of diagram.nodes) {
    const key = `${n.type}::${n.label.split("\n")[0]}`;
    const prev = counts.get(key);
    const details = summarizeNode(n);
    if (prev) {
      prev.qty += 1;
      if (details && !prev.details.includes(details)) prev.details += ` | ${details}`;
    } else {
      counts.set(key, { type: n.type, qty: 1, details });
    }
  }

  const rows: BomRow[] = [];
  for (const [key, v] of counts.entries()) {
    const item = key.split("::")[1];
    rows.push({ item, type: v.type, qty: v.qty, details: v.details });
  }
  rows.sort((a,b) => a.type.localeCompare(b.type) || a.item.localeCompare(b.item));
  return rows;
}

export function bomToCsv(rows: BomRow[]): string {
  const esc = (s: string) => `"${(s ?? "").replaceAll('"', '""')}"`;
  const header = ["Item", "Type", "Qty", "Details"].map(esc).join(",");
  const lines = rows.map(r => [r.item, r.type, String(r.qty), r.details].map(esc).join(","));
  return [header, ...lines].join("\n");
}
