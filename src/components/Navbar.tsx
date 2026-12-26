"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Shield, X } from "lucide-react";
import { useState } from "react";
import { ALL_ROUTES } from "@/lib/routes";
import { useStore } from "@/lib/store";

export function Navbar() {
  const pathname = usePathname();
  const { state, resetDemo } = useStore();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#1e3350] bg-[#07111f]/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Shield className="h-5 w-5 text-teal-300" />
          VendorGuard AI
        </Link>
        <nav className="hidden items-center gap-3 text-sm text-slate-300 lg:flex">
          {ALL_ROUTES.slice(0, 6).map((r) => (
            <Link
              key={r.href}
              href={r.href}
              className={pathname === r.href ? "text-teal-300" : "hover:text-white"}
            >
              {r.label}
            </Link>
          ))}
          <details className="relative">
            <summary className="cursor-pointer list-none hover:text-white">More</summary>
            <div className="absolute right-0 mt-2 w-52 rounded-xl border border-[#1e3350] bg-[#0d1b2e] p-2 shadow-xl">
              {ALL_ROUTES.map((r) => (
                <Link key={r.href} href={r.href} className="block rounded-lg px-3 py-2 hover:bg-[#13243d]">
                  {r.label}
                </Link>
              ))}
            </div>
          </details>
        </nav>
        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-[#1e3350] px-2 py-1 text-xs text-slate-300 md:inline">
            {state.actor} · {state.role}
          </span>
          <button className="btn btn-ghost text-xs" onClick={resetDemo} type="button">
            Reset Demo Data
          </button>
          <button className="lg:hidden" onClick={() => setOpen((v) => !v)} type="button" aria-label="Menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <div className="grid gap-1 border-t border-[#1e3350] px-4 py-3 lg:hidden">
          {ALL_ROUTES.map((r) => (
            <Link key={r.href} href={r.href} onClick={() => setOpen(false)} className="rounded-lg px-2 py-2 hover:bg-[#13243d]">
              {r.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
