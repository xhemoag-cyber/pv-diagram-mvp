export type GridType = "400V_3P_N_PE" | "400V_3P_PE";

export type ProjectInputs = {
  name: string;
  gridType: GridType;
  moduleWp: number;
  moduleCount: number;
  inverterModel: string;
  inverterAcKw: number;
  inverterCount: number;
  mpptCount: number;
  maxDcV: number;
  maxDcIMppt: number;
};

export type NodeType =
  | "inverter"
  | "lv_board"
  | "main_breaker"
  | "meter"
  | "spd"
  | "earthing_bar"
  | "generic_box";

export type DiagramNode = {
  id: string;
  type: NodeType;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  props: Record<string, string | number | boolean>;
};

export type Wire = {
  id: string;
  fromNodeId: string;
  toNodeId: string;
};

export type Diagram = {
  id: string;
  kind: "SLD_AC";
  nodes: DiagramNode[];
  wires: Wire[];
  createdAt: number;
  updatedAt: number;
};

export type Project = {
  id: string;
  inputs: ProjectInputs;
  diagram: Diagram | null;
};

export const DEFAULT_INPUTS: ProjectInputs = {
  name: "New PV Project",
  gridType: "400V_3P_N_PE",
  moduleWp: 540,
  moduleCount: 135,
  inverterModel: "Huawei SUN2000 (generic)",
  inverterAcKw: 15,
  inverterCount: 4,
  mpptCount: 2,
  maxDcV: 1100,
  maxDcIMppt: 13,
};

export const STORAGE_KEY = "pv_diagram_mvp_project_v1";
