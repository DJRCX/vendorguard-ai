import { Suspense } from "react";
import { ControlTower } from "@/components/ControlTower";

export default function AppPage() {
  return (
    <Suspense fallback={<div className="p-8 text-slate-400">Loading control tower…</div>}>
      <ControlTower />
    </Suspense>
  );
}
