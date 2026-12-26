import Link from "next/link";
import { ALL_ROUTES } from "@/lib/routes";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#1e3350] bg-[#07111f]">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 md:grid-cols-3">
        <div>
          <p className="font-semibold">VendorGuard AI</p>
          <p className="mt-2 text-sm text-slate-400">
            Synthetic Apex FinServe Ltd. tenant. No real customer contracts, personal data, or API keys.
          </p>
        </div>
        <div className="md:col-span-2">
          <p className="mb-2 text-sm font-semibold text-slate-300">All 12 public routes</p>
          <div className="flex flex-wrap gap-2">
            {ALL_ROUTES.map((r) => (
              <Link key={r.href} href={r.href} className="rounded-full border border-[#1e3350] px-3 py-1 text-xs text-slate-300 hover:text-white">
                {r.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
