import React from "react";
import type { NodeType } from "../model";

const ITEMS: { type: NodeType; label: string }[] = [
  { type: "generic_box", label: "Generic Box" },
  { type: "inverter", label: "Inverter" },
  { type: "lv_board", label: "LV Board" },
  { type: "main_breaker", label: "Breaker (MCCB)" },
  { type: "meter", label: "Meter" },
  { type: "spd", label: "SPD" },
  { type: "earthing_bar", label: "PE / Earth Bar" },
];

export default function Sidebar(props: { onAdd: (type: NodeType) => void; }) {
  return (
    <div style={{
      width: 220,
      borderRight: "1px solid #e5e5ee",
      background: "#fff",
      padding: 12,
      display: "grid",
      gap: 10,
      alignContent: "start",
      height: "calc(100vh - 49px)",
    }}>
      <div style={{ fontWeight: 700 }}>Library</div>
      <div style={{ fontSize: 12, color: "#666", lineHeight: 1.35 }}>
        Add components to canvas.
        <div style={{ marginTop: 6 }}>
          Tip: click a node → edit properties.
        </div>
      </div>

      <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
        {ITEMS.map((it) => (
          <button key={it.type} onClick={() => props.onAdd(it.type)} style={{ textAlign: "left" }}>
            + {it.label}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 10, fontSize: 12, color: "#666" }}>
        Shortcuts:
        <div><span className="kbd">Del</span> delete selected</div>
        <div><span className="kbd">Esc</span> deselect</div>
      </div>
    </div>
  );
}
