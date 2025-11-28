"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  tourId: string;
  tourTitle: string;
  persona: unknown;
  existingImageUrl: string | null;
  defaultPrompt: string;
};

export function CampaignImageSection({
  tourId,
  tourTitle,
  existingImageUrl,
  defaultPrompt,
}: Props) {
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [imageUrl, setImageUrl] = useState<string | null>(existingImageUrl);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch(`/api/tours/${tourId}/campaign/image`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        throw new Error("Bild konnte nicht generiert werden");
      }

      const data = (await response.json()) as { imageUrl: string };
      setImageUrl(data.imageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unbekannter Fehler");
    } finally {
      setIsGenerating(false);
    }
  }

  function handleResetPrompt() {
    setPrompt(defaultPrompt);
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm lg:p-8">
      <h2 className="mb-4 text-xl font-semibold text-slate-900">AI-Bild für diese Kampagne</h2>

      <div className="space-y-6">
        {imageUrl ? (
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <Image
              src={imageUrl}
              alt={`Kampagnenbild für ${tourTitle}`}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        ) : (
          <div className="flex aspect-video w-full items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50">
            <p className="text-base text-slate-500">Noch kein AI-Bild generiert</p>
          </div>
        )}

        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-700">Prompt</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            rows={3}
            placeholder="Bild-Prompt hier eingeben..."
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isGenerating ? "Bild wird generiert..." : "Bild mit KI generieren"}
          </button>
          <button
            type="button"
            onClick={handleResetPrompt}
            className="inline-flex items-center justify-center rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Prompt zurücksetzen
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
    </section>
  );
}

