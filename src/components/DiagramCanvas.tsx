import React, { useEffect, useMemo } from "react";
import { Stage, Layer, Rect, Text, Line, Group } from "react-konva";
import type Konva from "konva";
import type { Diagram, DiagramNode } from "../model";

function colorFor(type: DiagramNode["type"]) {
  switch (type) {
    case "inverter": return "#e8f2ff";
    case "lv_board": return "#fff3d6";
    case "main_breaker": return "#ffe3e3";
    case "meter": return "#e8ffef";
    case "spd": return "#f1e8ff";
    case "earthing_bar": return "#f3f3f3";
    default: return "#ffffff";
  }
}

function borderFor(type: DiagramNode["type"]) {
  switch (type) {
    case "main_breaker": return "#d00000";
    default: return "#333";
  }
}

export default function DiagramCanvas(props: {
  diagram: Diagram;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onNodeChange: (node: DiagramNode) => void;
  width: number;
  height: number;
  stageRef: React.RefObject<Konva.Stage>;
}) {
  const nodesById = useMemo(() => {
    const m = new Map<string, DiagramNode>();
    for (const n of props.diagram.nodes) m.set(n.id, n);
    return m;
  }, [props.diagram.nodes]);

  const wiresPoints = useMemo(() => {
    return props.diagram.wires.map(w => {
      const a = nodesById.get(w.fromNodeId);
      const b = nodesById.get(w.toNodeId);
      if (!a || !b) return { id: w.id, points: [0,0,0,0] };
      const ax = a.x + a.w;
      const ay = a.y + a.h / 2;
      const bx = b.x;
      const by = b.y + b.h / 2;
      const midx = (ax + bx) / 2;
      return { id: w.id, points: [ax, ay, midx, ay, midx, by, bx, by] };
    });
  }, [props.diagram.wires, nodesById]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") props.onSelect(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [props]);

  return (
    <Stage
      width={props.width}
      height={props.height}
      ref={props.stageRef}
      onMouseDown={(e) => {
        const clickedOnEmpty = e.target === e.target.getStage();
        if (clickedOnEmpty) props.onSelect(null);
      }}
      style={{ background: "#fafafe" }}
    >
      <Layer>
        <Text text="PV SLD (MVP)" x={16} y={12} fontSize={18} fontStyle="bold" />
        <Text text="Drag nodes • Export PDF/BOM • Local save" x={16} y={38} fontSize={12} fill="#666" />

        {wiresPoints.map(w => (
          <Line
            key={w.id}
            points={w.points}
            stroke="#222"
            strokeWidth={2}
            lineJoin="round"
          />
        ))}

        {props.diagram.nodes.map((n) => {
          const selected = props.selectedId === n.id;
          return (
            <Group
              key={n.id}
              x={n.x}
              y={n.y}
              draggable
              onDragEnd={(e) => {
                props.onNodeChange({ ...n, x: e.target.x(), y: e.target.y() });
              }}
              onMouseDown={(e) => {
                e.cancelBubble = true;
                props.onSelect(n.id);
              }}
            >
              <Rect
                width={n.w}
                height={n.h}
                fill={colorFor(n.type)}
                stroke={selected ? "#0066ff" : borderFor(n.type)}
                strokeWidth={selected ? 3 : 2}
                cornerRadius={8}
                shadowColor={selected ? "#0066ff" : undefined}
                shadowBlur={selected ? 8 : 0}
                shadowOpacity={selected ? 0.18 : 0}
              />
              <Text
                text={n.label}
                x={8}
                y={8}
                width={n.w - 16}
                height={n.h - 16}
                fontSize={12}
                fill="#111"
              />
            </Group>
          );
        })}
      </Layer>
    </Stage>
  );
}
