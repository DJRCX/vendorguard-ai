"use client";

import { useEffect, useState } from "react";

export interface Slide {
  title: string;
  bullets: string[];
  notes: string;
}

export function SlideDeck({
  title,
  slides,
}: {
  title: string;
  slides: Slide[];
}) {
  const [i, setI] = useState(0);
  const [notes, setNotes] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setI((v) => Math.min(slides.length - 1, v + 1));
      if (e.key === "ArrowLeft") setI((v) => Math.max(0, v - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [slides.length]);

  const slide = slides[i];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-teal-300">{title}</p>
          <h1 className="text-2xl font-semibold">
            Slide {i + 1} / {slides.length}
          </h1>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-ghost" type="button" onClick={() => setI((v) => Math.max(0, v - 1))}>
            ← Prev
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => setI((v) => Math.min(slides.length - 1, v + 1))}>
            Next →
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => setNotes((v) => !v)}>
            Speaker notes
          </button>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => document.documentElement.requestFullscreen?.()}
          >
            Fullscreen
          </button>
        </div>
      </div>
      <section className="card min-h-[420px] p-8">
        <h2 className="text-3xl font-semibold">{slide.title}</h2>
        <ul className="mt-6 space-y-3 text-lg text-slate-200">
          {slide.bullets.map((b) => (
            <li key={b}>• {b}</li>
          ))}
        </ul>
        {notes && <p className="mt-8 rounded-xl bg-[#081524] p-4 text-sm text-slate-300">{slide.notes}</p>}
      </section>
      <p className="mt-3 text-sm text-slate-400">Use ← / → keys to navigate.</p>
    </div>
  );
}
