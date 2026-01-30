# PV Diagram MVP (Frontend-only)

A minimal web MVP to generate and edit PV electrical single-line diagrams (SLD), export PDF, and export BOM (CSV).

- React + TypeScript + Vite
- Konva canvas (drag nodes)
- Auto-generate simple AC SLD from wizard inputs
- Local save (browser storage)
- Export PDF (A3 landscape) and BOM CSV

## Requirements
- Node.js 18+ recommended

## Run locally
```bash
npm install
npm run dev
```

Open the URL shown in terminal (default http://localhost:5173)

## Notes
- This is an MVP: wires are auto-generated (no manual wire routing yet).
- Next step is to add DC stringing + MPPT assignment + validation warnings.
