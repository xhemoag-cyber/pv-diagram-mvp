import React, { useEffect, useMemo, useRef, useState } from "react";
import type Konva from "konva";
import TopBar from "./components/TopBar";
import Wizard from "./components/Wizard";
import Sidebar from "./components/Sidebar";
import PropertiesPanel from "./components/PropertiesPanel";
import DiagramCanvas from "./components/DiagramCanvas";
import type { DiagramNode, Project } from "./model";
import { DEFAULT_INPUTS } from "./model";
import { generateSld } from "./engine";
import { clearProject, loadProject, saveProject } from "./storage";
import { buildBom, bomToCsv } from "./bom";
import { nanoid } from "nanoid";
import { jsPDF } from "jspdf";

type View = "wizard" | "editor";

export default function App() {
  const [view, setView] = useState<View>("wizard");
  const [project, setProject] = useState<Project>(() => {
    const loaded = typeof window !== "undefined" ? loadProject() : null;
    if (loaded) return loaded;
    return { id: nanoid(), inputs: DEFAULT_INPUTS, diagram: null };
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const stageRef = useRef<Konva.Stage>(null);

  const [size, setSize] = useState({ w: 1200, h: 700 });
  useEffect(() => {
    const onResize = () => {
      const topBarH = 49;
      const sidebarW = 220;
      const propsW = 320;
      const w = Math.max(600, window.innerWidth - sidebarW - propsW);
      const h = Math.max(420, window.innerHeight - topBarH);
      setSize({ w, h });
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const selectedNode = useMemo(() => {
    if (!project.diagram || !selectedId) return null;
    return project.diagram.nodes.find(n => n.id === selectedId) ?? null;
  }, [project.diagram, selectedId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Delete" && selectedId && project.diagram) {
        deleteNode(selectedId);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, project.diagram]);

  function createProject(inputs: typeof project.inputs) {
    const diagram = generateSld(inputs);
    const next: Project = { id: nanoid(), inputs, diagram };
    setProject(next);
    setSelectedId(null);
    setView("editor");
    saveProject(next);
  }

  function updateNode(node: DiagramNode) {
    if (!project.diagram) return;
    const nodes = project.diagram.nodes.map(n => (n.id === node.id ? node : n));
    const next = { ...project, diagram: { ...project.diagram, nodes, updatedAt: Date.now() } };
    setProject(next);
  }

  function deleteNode(id: string) {
    if (!project.diagram) return;
    const nodes = project.diagram.nodes.filter(n => n.id !== id);
    const wires = project.diagram.wires.filter(w => w.fromNodeId !== id && w.toNodeId !== id);
    const next = { ...project, diagram: { ...project.diagram, nodes, wires, updatedAt: Date.now() } };
    setProject(next);
    setSelectedId(null);
  }

  function addNode(type: DiagramNode["type"]) {
    if (!project.diagram) return;

    const baseX = 120 + Math.random() * 120;
    const baseY = 120 + Math.random() * 220;

    const newNode: DiagramNode = {
      id: suggestId(type, project.diagram.nodes),
      type,
      label: defaultLabel(type),
      x: baseX,
      y: baseY,
      w: type === "lv_board" ? 170 : 140,
      h: type === "earthing_bar" ? 40 : 55,
      props: defaultProps(type),
    };

    const next = {
      ...project,
      diagram: {
        ...project.diagram,
        nodes: [...project.diagram.nodes, newNode],
        updatedAt: Date.now(),
      }
    };
    setProject(next);
    setSelectedId(newNode.id);
  }

  function suggestId(type: DiagramNode["type"], nodes: DiagramNode[]) {
    const prefix =
      type === "inverter" ? "INV" :
      type === "lv_board" ? "LV" :
      type === "main_breaker" ? "QF" :
      type === "meter" ? "MTR" :
      type === "spd" ? "SPD" :
      type === "earthing_bar" ? "PE" :
      "BOX";

    let i = 1;
    while (nodes.some(n => n.id === `${prefix}${i}`) || nodes.some(n => n.id === `${prefix}-${String(i).padStart(2,"0")}`)) i++;
    return type === "inverter" ? `${prefix}-${String(i).padStart(2,"0")}` : `${prefix}${i}`;
  }

  function defaultLabel(type: DiagramNode["type"]) {
    switch (type) {
      case "inverter": return "Inverter\n(TBD)";
      case "lv_board": return "LV Board\n(Combiner)";
      case "main_breaker": return "Breaker\n(TBD)";
      case "meter": return "Meter\n(TBD)";
      case "spd": return "SPD\nType II";
      case "earthing_bar": return "PE / EARTH BAR";
      default: return "Box\n(TBD)";
    }
  }

  function defaultProps(type: DiagramNode["type"]) {
    switch (type) {
      case "inverter": return { ac_kw: 15, phases: 3, model: "TBD" };
      case "main_breaker": return { rated_a: 250, icu_ka: 36 };
      case "spd": return { type: "Type II", u: "400V" };
      case "meter": return { type: "2-way", ct: "TBD" };
      case "lv_board": return { grid: project.inputs.gridType };
      default: return {};
    }
  }

  function onSave() {
    saveProject(project);
    alert("Saved locally (browser storage).");
  }

  function onNew() {
    if (confirm("Start a new project? This will clear local saved project.")) {
      clearProject();
      setProject({ id: nanoid(), inputs: DEFAULT_INPUTS, diagram: null });
      setSelectedId(null);
      setView("wizard");
    }
  }

  function exportBom() {
    if (!project.diagram) return;
    const rows = buildBom(project.diagram);
    const csv = bomToCsv(rows);
    downloadText(csv, `${safe(project.inputs.name)}_BOM.csv`, "text/csv;charset=utf-8");
  }

  async function exportPdf() {
    if (!project.diagram) return;
    const stage = stageRef.current;
    if (!stage) return;

    const dataUrl = stage.toDataURL({ pixelRatio: 2 });

    const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: "a3" });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();

    pdf.setFontSize(14);
    pdf.text(project.inputs.name, 36, 34);
    pdf.setFontSize(10);
    pdf.text(`Generated: ${new Date().toLocaleString()}`, 36, 50);

    const margin = 28;
    const imgY = 64;
    const imgW = pageW - margin * 2;
    const imgH = pageH - imgY - margin;

    pdf.addImage(dataUrl, "PNG", margin, imgY, imgW, imgH, undefined, "FAST");
    pdf.save(`${safe(project.inputs.name)}_SLD.pdf`);
  }

  return (
    <div>
      <TopBar
        title="PV Diagram MVP (Frontend-only)"
        onNew={onNew}
        onExportPdf={exportPdf}
        onExportBom={exportBom}
        onSave={onSave}
      />

      {view === "wizard" ? (
        <Wizard initial={project.inputs} onCreate={createProject} />
      ) : (
        <div style={{ display: "flex" }}>
          <Sidebar onAdd={addNode} />

          <div style={{ flex: 1 }}>
            {project.diagram ? (
              <DiagramCanvas
                diagram={project.diagram}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onNodeChange={updateNode}
                width={size.w}
                height={size.h}
                stageRef={stageRef}
              />
            ) : null}
          </div>

          <PropertiesPanel
            node={selectedNode}
            onChange={updateNode}
            onDelete={() => selectedId && deleteNode(selectedId)}
          />
        </div>
      )}
    </div>
  );
}

function downloadText(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function safe(name: string) {
  return name.replace(/[^a-z0-9-_]+/gi, "_").replace(/_+/g, "_").replace(/^_+|_+$/g, "");
}
