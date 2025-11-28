"use client";

type Props = {
  personaKey?: string | null;
};

export function PersonaCard({ personaKey }: Props) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-sm">
      <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Persona</p>
      <h3 className="mt-2 text-lg font-semibold text-slate-900">
        {personaKey ?? "Noch nicht zugewiesen"}
      </h3>
      <p className="mt-2 text-sm text-slate-600">
        TODO: Hier folgen zusammengefasste Insights, Tonalität und Hook-Ideen für die Persona.
      </p>
      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => console.info("TODO: generate marketing image")}
          className="rounded-full border border-slate-900 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-900 hover:text-white"
        >
          Bild neu erzeugen (TODO)
        </button>
        <button
          type="button"
          onClick={() => console.info("TODO: generate social captions")}
          className="rounded-full border border-slate-900 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-900 hover:text-white"
        >
          Social Captions erzeugen (TODO)
        </button>
        <button
          type="button"
          onClick={() => console.info("TODO: generate newsletter text")}
          className="rounded-full border border-slate-900 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-900 hover:text-white"
        >
          Newsletter-Text erzeugen (TODO)
        </button>
      </div>
    </section>
  );
}

