import type { ReactNode } from "react";

export default function ArchitecturePage() {
  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <h1 className="text-3xl font-semibold">Architecture</h1>
      <Diagram
        title="(a) App Router + API + Dual Engine Store"
        svg={
          <svg viewBox="0 0 800 220" className="w-full">
            <rect x="20" y="70" width="160" height="70" rx="10" fill="#12304d" stroke="#2dd4bf" />
            <text x="40" y="110" fill="#e8eef7">App Router UI</text>
            <rect x="230" y="70" width="160" height="70" rx="10" fill="#12304d" stroke="#38bdf8" />
            <text x="255" y="110" fill="#e8eef7">API Routes</text>
            <rect x="440" y="30" width="160" height="60" rx="10" fill="#12304d" stroke="#fbbf24" />
            <text x="470" y="65" fill="#e8eef7">OpenAI optional</text>
            <rect x="440" y="120" width="160" height="60" rx="10" fill="#12304d" stroke="#2dd4bf" />
            <text x="455" y="155" fill="#e8eef7">Deterministic engine</text>
            <rect x="640" y="70" width="140" height="70" rx="10" fill="#12304d" stroke="#93a4bd" />
            <text x="655" y="110" fill="#e8eef7">localStorage</text>
            <path d="M180 105 H230" stroke="#93a4bd" />
            <path d="M390 90 H440" stroke="#93a4bd" />
            <path d="M390 120 H440" stroke="#93a4bd" />
            <path d="M600 150 H640" stroke="#93a4bd" />
          </svg>
        }
      />
      <Diagram
        title="(b) Multi-Agent Orchestrator"
        svg={
          <svg viewBox="0 0 800 240" className="w-full">
            <rect x="300" y="20" width="200" height="50" rx="10" fill="#12304d" stroke="#2dd4bf" />
            <text x="345" y="50" fill="#e8eef7">Orchestrator</text>
            {["Intake", "Contract", "TPRM", "Renewal"].map((label, i) => (
              <g key={label}>
                <rect x={40 + i * 190} y="140" width="160" height="60" rx="10" fill="#12304d" stroke="#38bdf8" />
                <text x={80 + i * 190} y="175" fill="#e8eef7">
                  {label}
                </text>
                <path d={`M400 70 L${120 + i * 190} 140`} stroke="#93a4bd" />
              </g>
            ))}
          </svg>
        }
      />
      <Diagram
        title="(c) Dual Memory & TPRM/Contract KB"
        svg={
          <svg viewBox="0 0 800 200" className="w-full">
            <rect x="40" y="60" width="220" height="80" rx="10" fill="#12304d" stroke="#2dd4bf" />
            <text x="70" y="105" fill="#e8eef7">Org Procurement Memory</text>
            <rect x="300" y="60" width="220" height="80" rx="10" fill="#12304d" stroke="#38bdf8" />
            <text x="325" y="105" fill="#e8eef7">TPRM & Contract KB</text>
            <rect x="560" y="60" width="200" height="80" rx="10" fill="#12304d" stroke="#fbbf24" />
            <text x="600" y="105" fill="#e8eef7">Cited answers §</text>
            <path d="M260 100 H300" stroke="#93a4bd" />
            <path d="M520 100 H560" stroke="#93a4bd" />
          </svg>
        }
      />
      <Diagram
        title="(d) Workflow & Hash-Chain Audit Pipeline"
        svg={
          <svg viewBox="0 0 800 180" className="w-full">
            {["Intake", "Score", "HITL", "Playbook", "SHA-256 chain"].map((label, i) => (
              <g key={label}>
                <rect x={20 + i * 155} y="60" width="140" height="60" rx="10" fill="#12304d" stroke="#2dd4bf" />
                <text x={40 + i * 155} y="95" fill="#e8eef7">
                  {label}
                </text>
                {i < 4 && <path d={`M${160 + i * 155} 90 H${175 + i * 155}`} stroke="#93a4bd" />}
              </g>
            ))}
          </svg>
        }
      />
    </main>
  );
}

function Diagram({ title, svg }: { title: string; svg: ReactNode }) {
  return (
    <section className="card p-4">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {svg}
    </section>
  );
}
