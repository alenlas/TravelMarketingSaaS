"use client";

import { useState } from "react";

type Props = {
  tourId: string;
  tourTitle: string;
  persona: unknown;
  existingText: string | null;
  existingCaptions: string[];
};

export function CampaignTextSection({
  tourId,
  existingText,
  existingCaptions,
}: Props) {
  const [text, setText] = useState<string>(
    existingText ?? existingCaptions[0] ?? "",
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(text);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch(`/api/tours/${tourId}/campaign/text`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error("Text konnte nicht generiert werden");
      }

      const data = (await response.json()) as { text: string; captions: string[] };
      setText(data.text);
      setEditText(data.text);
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
      const response = await fetch(`/api/tours/${tourId}/campaign/text`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: editText }),
      });

      if (!response.ok) {
        throw new Error("Text konnte nicht gespeichert werden");
      }

      setText(editText);
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unbekannter Fehler");
    } finally {
      setIsGenerating(false);
    }
  }

  const displayText = text || "Noch keine KI-Inhalte generiert.";

  return (
    <section className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm lg:p-8">
      <h2 className="mb-4 text-xl font-semibold text-slate-900">Social-Media-Text</h2>

      {isEditing ? (
        <div className="space-y-4">
          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white p-4 text-base text-slate-900 focus:border-slate-900 focus:outline-none"
            rows={8}
            placeholder="Social-Media-Text hier eingeben..."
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
                setEditText(text);
              }}
              className="inline-flex items-center justify-center rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Abbrechen
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="whitespace-pre-wrap text-base leading-relaxed text-slate-900">
              {displayText}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGenerating ? "KI generiert..." : "Text mit KI erstellen/auffrischen"}
            </button>
            {text && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center justify-center rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Text bearbeiten & speichern
              </button>
            )}
          </div>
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

