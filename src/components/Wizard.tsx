import React, { useMemo, useState } from "react";
import type { ProjectInputs } from "../model";
import { DEFAULT_INPUTS } from "../model";

function Field(props: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <div style={{ fontSize: 13, color: "#222" }}>{props.label}</div>
      {props.children}
      {props.hint ? <div style={{ fontSize: 12, color: "#666" }}>{props.hint}</div> : null}
    </label>
  );
}

export default function Wizard(props: {
  initial?: ProjectInputs;
  onCreate: (inputs: ProjectInputs) => void;
}) {
  const [inputs, setInputs] = useState<ProjectInputs>(props.initial ?? DEFAULT_INPUTS);

  const dcKw = useMemo(() => (inputs.moduleWp * inputs.moduleCount) / 1000, [inputs]);
  const acKw = useMemo(() => inputs.inverterAcKw * inputs.inverterCount, [inputs]);
  const ratio = useMemo(() => (acKw > 0 ? dcKw / acKw : 0), [dcKw, acKw]);

  const set = <K extends keyof ProjectInputs>(k: K, v: ProjectInputs[K]) =>
    setInputs((p) => ({ ...p, [k]: v }));

  return (
    <div style={{ maxWidth: 980, margin: "0 auto", padding: 16 }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        alignItems: "baseline",
        marginBottom: 12
      }}>
        <h2 style={{ margin: 0 }}>Create PV Project (Wizard)</h2>
        <div style={{ fontSize: 12, color: "#666" }}>
          Default output: <span className="kbd">A3 landscape</span> • grid: <span className="kbd">400V</span> • IEC-simple symbols
        </div>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: 12
      }}>
        <div style={{ background: "#fff", border: "1px solid #e5e5ee", borderRadius: 12, padding: 12 }}>
          <h3 style={{ marginTop: 0 }}>Project</h3>
          <Field label="Project name">
            <input value={inputs.name} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field label="Grid type">
            <select value={inputs.gridType} onChange={(e) => set("gridType", e.target.value as any)}>
              <option value="400V_3P_N_PE">400V 3P+N+PE</option>
              <option value="400V_3P_PE">400V 3P+PE</option>
            </select>
          </Field>
        </div>

        <div style={{ background: "#fff", border: "1px solid #e5e5ee", borderRadius: 12, padding: 12 }}>
          <h3 style={{ marginTop: 0 }}>PV Field</h3>
          <Field label="Module power (Wp)">
            <input type="number" value={inputs.moduleWp} onChange={(e) => set("moduleWp", Number(e.target.value))} />
          </Field>
          <Field label="Module count">
            <input type="number" value={inputs.moduleCount} onChange={(e) => set("moduleCount", Number(e.target.value))} />
          </Field>
          <div style={{ marginTop: 10, fontSize: 13 }}>
            DC size: <b>{dcKw.toFixed(1)} kWp</b>
          </div>
        </div>

        <div style={{ background: "#fff", border: "1px solid #e5e5ee", borderRadius: 12, padding: 12 }}>
          <h3 style={{ marginTop: 0 }}>Inverters</h3>
          <Field label="Inverter model">
            <input value={inputs.inverterModel} onChange={(e) => set("inverterModel", e.target.value)} />
          </Field>
          <Field label="AC power per inverter (kW)">
            <input type="number" value={inputs.inverterAcKw} onChange={(e) => set("inverterAcKw", Number(e.target.value))} />
          </Field>
          <Field label="Inverter count">
            <input type="number" value={inputs.inverterCount} onChange={(e) => set("inverterCount", Math.max(1, Number(e.target.value)))} />
          </Field>

          <details style={{ marginTop: 10 }}>
            <summary style={{ cursor: "pointer" }}>DC limits (optional)</summary>
            <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
              <Field label="MPPT count">
                <input type="number" value={inputs.mpptCount} onChange={(e) => set("mpptCount", Math.max(1, Number(e.target.value)))} />
              </Field>
              <Field label="Max DC voltage (V)">
                <input type="number" value={inputs.maxDcV} onChange={(e) => set("maxDcV", Number(e.target.value))} />
              </Field>
              <Field label="Max DC current per MPPT (A)">
                <input type="number" value={inputs.maxDcIMppt} onChange={(e) => set("maxDcIMppt", Number(e.target.value))} />
              </Field>
            </div>
          </details>

          <div style={{ marginTop: 10, fontSize: 13 }}>
            AC size: <b>{acKw.toFixed(1)} kW</b> • DC/AC: <b>{ratio.toFixed(2)}</b>
          </div>
        </div>
      </div>

      <div style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        alignItems: "center",
        marginTop: 14
      }}>
        <div style={{ fontSize: 13, color: "#555" }}>
          Click <span className="kbd">Create & Generate SLD</span> to open the editor.
        </div>
        <button
          onClick={() => props.onCreate(inputs)}
          style={{ padding: "10px 14px", fontWeight: 650 }}
        >
          Create & Generate SLD
        </button>
      </div>
    </div>
  );
}
