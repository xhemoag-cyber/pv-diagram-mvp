import React from "react";

export default function TopBar(props: {
  title: string;
  onNew: () => void;
  onExportPdf: () => void;
  onExportBom: () => void;
  onSave: () => void;
}) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "12px 16px",
      borderBottom: "1px solid #e5e5ee",
      background: "#fff",
      position: "sticky",
      top: 0,
      zIndex: 20,
      height: 49,
    }}>
      <div style={{ display: "flex", gap: 12, alignItems: "baseline" }}>
        <div style={{ fontWeight: 700 }}>{props.title}</div>
        <div style={{ fontSize: 12, color: "#666" }}>
          MVP • Drag nodes • Export PDF/BOM • Local save
        </div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={props.onSave}>Save</button>
        <button onClick={props.onExportBom}>Export BOM</button>
        <button onClick={props.onExportPdf}>Export PDF</button>
        <button onClick={props.onNew} style={{ marginLeft: 8 }}>New</button>
      </div>
    </div>
  );
}
