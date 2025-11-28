import type { Recommendation } from "@/lib/recommendations";

type Props = {
  recommendations: Recommendation[];
};

export function RecommendationsPanel({ recommendations }: Props) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm">
      <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Suggested Next Steps</p>
      <h3 className="mt-1 text-lg font-semibold text-slate-900">Empfehlungen</h3>
      <ul className="mt-4 space-y-3 text-sm text-slate-600">
        {recommendations.map((rec) => (
          <li key={rec.title} className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="font-semibold text-slate-900">{rec.title}</p>
            <p className="text-sm text-slate-600">{rec.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

