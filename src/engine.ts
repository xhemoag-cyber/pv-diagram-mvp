import { nanoid } from "nanoid";
import type { Diagram, DiagramNode, ProjectInputs, Wire } from "./model";

export function generateSld(inputs: ProjectInputs): Diagram {
  const now = Date.now();

  const invCurrentA = estimateThreePhaseCurrentA(inputs.inverterAcKw * 1000, 400, 0.99);
  const totalCurrentA = invCurrentA * inputs.inverterCount;
  const mainBreakerA = pickStandardRating(Math.ceil(totalCurrentA * 1.25));

  const nodes: DiagramNode[] = [];

  const invStartX = 80;
  const invStartY = 120;
  const invGap = 70;

  for (let i = 1; i <= inputs.inverterCount; i++) {
    const id = `INV-${String(i).padStart(2, "0")}`;
    nodes.push({
      id,
      type: "inverter",
      label: `${id}\n${inputs.inverterAcKw} kW`,
      x: invStartX,
      y: invStartY + (i - 1) * invGap,
      w: 140,
      h: 48,
      props: {
        model: inputs.inverterModel,
        ac_kw: inputs.inverterAcKw,
        i_est_a: round(invCurrentA, 1),
        phases: 3,
      },
    });
  }

  const lvBoardId = "LV-BOARD";
  nodes.push({
    id: lvBoardId,
    type: "lv_board",
    label: "LV BOARD\n(AC Combiner)",
    x: 320,
    y: 170,
    w: 170,
    h: 70,
    props: { grid: inputs.gridType },
  });

  nodes.push({
    id: "SPD1",
    type: "spd",
    label: "SPD1\nType II",
    x: 560,
    y: 140,
    w: 120,
    h: 50,
    props: { type: "Type II", u: "400V" },
  });

  nodes.push({
    id: "QF1",
    type: "main_breaker",
    label: `QF1\nMCCB ${mainBreakerA}A`,
    x: 560,
    y: 220,
    w: 140,
    h: 55,
    props: { rated_a: mainBreakerA, icu_ka: 36 },
  });

  nodes.push({
    id: "MTR-01",
    type: "meter",
    label: "MTR-01\nBi-directional",
    x: 760,
    y: 220,
    w: 160,
    h: 55,
    props: { type: "2-way", ct: "TBD" },
  });

  nodes.push({
    id: "PCC",
    type: "generic_box",
    label: "PCC\nGrid Connection",
    x: 980,
    y: 220,
    w: 170,
    h: 55,
    props: { voltage: "400V" },
  });

  nodes.push({
    id: "PE-BAR",
    type: "earthing_bar",
    label: "PE / EARTH BAR",
    x: 760,
    y: 320,
    w: 220,
    h: 40,
    props: {},
  });

  const wires: Wire[] = [];

  for (let i = 1; i <= inputs.inverterCount; i++) {
    const invId = `INV-${String(i).padStart(2, "0")}`;
    wires.push({ id: nanoid(), fromNodeId: invId, toNodeId: lvBoardId });
  }

  wires.push({ id: nanoid(), fromNodeId: lvBoardId, toNodeId: "QF1" });
  wires.push({ id: nanoid(), fromNodeId: "QF1", toNodeId: "MTR-01" });
  wires.push({ id: nanoid(), fromNodeId: "MTR-01", toNodeId: "PCC" });

  wires.push({ id: nanoid(), fromNodeId: lvBoardId, toNodeId: "SPD1" });

  wires.push({ id: nanoid(), fromNodeId: "SPD1", toNodeId: "PE-BAR" });
  wires.push({ id: nanoid(), fromNodeId: lvBoardId, toNodeId: "PE-BAR" });

  return { id: nanoid(), kind: "SLD_AC", nodes, wires, createdAt: now, updatedAt: now };
}

export function estimateThreePhaseCurrentA(powerW: number, voltageV: number, pf: number) {
  return powerW / (Math.sqrt(3) * voltageV * pf);
}

export function pickStandardRating(a: number) {
  const std = [16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 320, 400, 500, 630, 800, 1000, 1250, 1600];
  for (const r of std) if (a <= r) return r;
  return std[std.length - 1];
}

function round(n: number, d: number) {
  const p = Math.pow(10, d);
  return Math.round(n * p) / p;
}
