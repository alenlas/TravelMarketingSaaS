"use client";

import { useState } from "react";

type Props = {
  tourId: string;
  tourTitle: string;
  persona: unknown;
  fillRate: number | null;
  existingConcept: string | null;
};

export function CampaignConceptSection({
  tourId,
  existingConcept,
}: Props) {
  const [concept, setConcept] = useState<string | null>(existingConcept);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(concept ?? "");
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch(`/api/tours/${tourId}/campaign/concept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error("Konzept konnte nicht generiert werden");
      }

      const data = (await response.json()) as { concept: string };
      setConcept(data.concept);
      setEditText(data.concept);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unbekannter Fehler");
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleSave() {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch(`/api/tours/${tourId}/campaign/concept`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ concept: editText }),
      });

      if (!response.ok) {
        throw new Error("Konzept konnte nicht gespeichert werden");
      }

      setConcept(editText);
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unbekannter Fehler");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm lg:p-8">
      <h2 className="mb-4 text-xl font-semibold text-slate-900">Vorgeschlagene Kampagne</h2>
      <p className="mb-6 text-sm text-slate-600">
        Die KI schlägt folgende Kampagnenidee für den kommenden Zeitraum vor.
      </p>

      {concept ? (
        <div className="space-y-4">
          {isEditing ? (
            <div className="space-y-3">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-4 text-base text-slate-900 focus:border-slate-900 focus:outline-none"
                rows={4}
                placeholder="Kampagnenkonzept hier eingeben..."
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isGenerating}
                  className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isGenerating ? "Speichern..." : "Speichern"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setEditText(concept);
                  }}
                  className="inline-flex items-center justify-center rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Abbrechen
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                <p className="text-base leading-relaxed text-slate-900">{concept}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center justify-center rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Bearbeiten
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-8 text-center">
            <p className="text-base text-slate-600">Noch keine Kampagnenidee generiert.</p>
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="inline-flex items-center justify-center rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isGenerating ? "KI generiert..." : "Kampagnenidee mit KI vorschlagen"}
          </button>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
    </section>
  );
}

