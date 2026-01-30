import React, { useMemo } from "react";
import type { DiagramNode } from "../model";

function Row(props: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "90px 1fr", gap: 8, alignItems: "center" }}>
      <div style={{ fontSize: 12, color: "#555" }}>{props.label}</div>
      {props.children}
    </div>
  );
}

export default function PropertiesPanel(props: {
  node: DiagramNode | null;
  onChange: (node: DiagramNode) => void;
  onDelete: () => void;
}) {
  const entries = useMemo(() => Object.entries(props.node?.props ?? {}), [props.node]);

  return (
    <div style={{
      width: 320,
      borderLeft: "1px solid #e5e5ee",
      background: "#fff",
      padding: 12,
      height: "calc(100vh - 49px)",
      overflow: "auto",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontWeight: 700 }}>Properties</div>
        {props.node ? <button onClick={props.onDelete}>Delete</button> : null}
      </div>

      {!props.node ? (
        <div style={{ marginTop: 10, fontSize: 12, color: "#666" }}>
          Select a component to edit.
        </div>
      ) : (
        <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
          <Row label="ID"><input value={props.node.id} readOnly /></Row>
          <Row label="Type"><input value={props.node.type} readOnly /></Row>
          <Row label="Label">
            <textarea
              value={props.node.label}
              onChange={(e) => props.onChange({ ...props.node!, label: e.target.value })}
              rows={3}
            />
          </Row>
          <Row label="X">
            <input
              type="number"
              value={Math.round(props.node.x)}
              onChange={(e) => props.onChange({ ...props.node!, x: Number(e.target.value) })}
            />
          </Row>
          <Row label="Y">
            <input
              type="number"
              value={Math.round(props.node.y)}
              onChange={(e) => props.onChange({ ...props.node!, y: Number(e.target.value) })}
            />
          </Row>
          <Row label="W">
            <input
              type="number"
              value={Math.round(props.node.w)}
              onChange={(e) => props.onChange({ ...props.node!, w: Math.max(40, Number(e.target.value)) })}
            />
          </Row>
          <Row label="H">
            <input
              type="number"
              value={Math.round(props.node.h)}
              onChange={(e) => props.onChange({ ...props.node!, h: Math.max(30, Number(e.target.value)) })}
            />
          </Row>

          <div style={{ marginTop: 4, fontSize: 12, color: "#666" }}>Props (key/value)</div>
          {entries.length === 0 ? (
            <div style={{ fontSize: 12, color: "#666" }}>No props.</div>
          ) : (
            <div style={{ display: "grid", gap: 8 }}>
              {entries.map(([k, v]) => (
                <Row key={k} label={k}>
                  <input
                    value={String(v)}
                    onChange={(e) => {
                      const next = { ...props.node!.props, [k]: e.target.value };
                      props.onChange({ ...props.node!, props: next });
                    }}
                  />
                </Row>
              ))}
            </div>
          )}

          <button
            onClick={() => {
              const k = prompt("New prop key (e.g., rated_a, icu_ka, model)?");
              if (!k) return;
              const next = { ...props.node!.props, [k]: "" };
              props.onChange({ ...props.node!, props: next });
            }}
          >
            + Add prop
          </button>
        </div>
      )}
    </div>
  );
}
