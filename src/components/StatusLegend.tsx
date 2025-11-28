import { STATUS_META } from "@/lib/occupancy";

export function StatusLegend() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white/60 p-4 shadow-sm">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
        Status-Legende & Datenschutz
      </h3>
      <div className="mt-3 grid gap-3 text-sm text-slate-600 md:grid-cols-3">
        {Object.entries(STATUS_META).map(([status, meta]) => (
          <div
            key={status}
            className="rounded-xl border border-slate-100 bg-slate-50/80 p-3"
          >
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {status === "ROT" ? "🔴 ROT" : status === "GELB" ? "🟡 GELB" : "🟢 GRÜN"}
            </div>
            <p className="mt-1 text-sm font-medium text-slate-900">{meta.label}</p>
            <p className="text-xs text-slate-500">{meta.description}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Die Auslastungsanzeige zeigt bewusst nur ungefähre Bereiche (ca. 20/40/60/80 %) und keine
        exakten Buchungszahlen, um sensible Daten zu schützen.
      </p>
    </section>
  );
}

