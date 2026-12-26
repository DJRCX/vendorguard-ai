export function downloadBlob(filename: string, content: string, mime: string): void {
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

export function downloadJSON(filename: string, data: unknown): void {
  downloadBlob(filename, JSON.stringify(data, null, 2), "application/json");
}

export function downloadCSV(filename: string, rows: Record<string, unknown>[]): void {
  if (!rows.length) {
    downloadBlob(filename, "", "text/csv");
    return;
  }
  const headers = Object.keys(rows[0]);
  const escape = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => escape(r[h])).join(","))].join(
    "\n",
  );
  downloadBlob(filename, csv, "text/csv");
}

export function downloadMarkdown(filename: string, md: string): void {
  downloadBlob(filename, md, "text/markdown");
}

export function printMarkdown(title: string, md: string): void {
  const w = window.open("", "_blank", "noopener,noreferrer,width=900,height=700");
  if (!w) return;
  w.document.write(
    `<!doctype html><html><head><title>${title}</title><style>body{font-family:Georgia,serif;padding:32px;white-space:pre-wrap;line-height:1.5}</style></head><body>${md
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")}</body></html>`,
  );
  w.document.close();
  w.focus();
  w.print();
}
