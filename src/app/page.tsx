import { prisma } from "@/lib/prisma";
import { TourCard } from "@/components/TourCard";
import { StatusLegend } from "@/components/StatusLegend";

export const revalidate = 0;

export default async function DashboardPage() {
  const tours = await prisma.tour.findMany({
    orderBy: { startTime: "asc" },
  });

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10">
      <section className="rounded-3xl border border-slate-200 bg-white/80 p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-400">
          Überblick
        </p>
        <div className="mt-2 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-3xl font-semibold text-slate-900">
              Geführte Touren · Status & Bedarf
            </h2>
            <p className="mt-3 max-w-2xl text-base text-slate-600">
              Sofort erkennen, welche Führungen Marketing-Schub brauchen.
              Auslastung wird nur in groben Stufen angezeigt (20/40/60/80 %),
              damit sensible Buchungszahlen geschützt bleiben.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-500">
            Live-Daten aus Prisma/PostgreSQL · AI-gestützte Inhalte in Sekunden
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        {tours.map((tour) => (
          <TourCard key={tour.id} tour={tour} />
        ))}
      </section>

      <StatusLegend />
    </main>
  );
}
