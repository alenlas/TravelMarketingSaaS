"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { MarketingPackageDTO } from "@/lib/marketing";

type Props = {
  packages: MarketingPackageDTO[];
};

export function MarketingContentPanel({ packages }: Props) {
  const [selectedId, setSelectedId] = useState(packages[0]?.id ?? null);

  const selectedPackage = useMemo(() => {
    if (!selectedId) return packages[0];
    return packages.find((pkg) => pkg.id === selectedId) ?? packages[0];
  }, [packages, selectedId]);

  const options = packages.map((pkg) => ({
    id: pkg.id,
    label: `${pkg.channel.replace("_", " ")} · ${pkg.language}`,
  }));

  const handlePlaceholder = (type: "image" | "copy") => {
    console.info(`TODO: Trigger ${type} regeneration for package ${selectedPackage?.id}`);
  };

  return (
    <section id="marketing" className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Marketing-Paket</p>
          <h3 className="text-lg font-semibold text-slate-900">Aktuelle Inhalte</h3>
        </div>
        {options.length > 1 && (
          <select
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 focus:border-slate-900 focus:outline-none"
            value={selectedPackage?.id}
            onChange={(event) => setSelectedId(event.target.value)}
          >
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        )}
      </div>

      {selectedPackage ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[3fr,2fr]">
          <div className="space-y-4 text-sm text-slate-600">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Headline</p>
              <p className="text-base font-semibold text-slate-900">{selectedPackage.headline}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Teaser</p>
              <p>{selectedPackage.teaser}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Langtext</p>
              <p className="whitespace-pre-line">{selectedPackage.longText}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Social Captions</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {selectedPackage.socialCaptions.map((caption) => (
                  <li key={caption}>{caption}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handlePlaceholder("image")}
                className="rounded-full border border-slate-900 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-900 hover:text-white"
              >
                Bild regenerieren (TODO)
              </button>
              <button
                type="button"
                onClick={() => handlePlaceholder("copy")}
                className="rounded-full border border-slate-900 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-900 hover:text-white"
              >
                Texte regenerieren (TODO)
              </button>
            </div>
          </div>
          <div className="space-y-3">
            {selectedPackage.imageUrl ? (
              <div className="relative h-48 w-full overflow-hidden rounded-2xl">
                <Image
                  src={selectedPackage.imageUrl}
                  alt="Marketingvisual"
                  fill
                  sizes="(max-width: 1024px) 100vw, 400px"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
                Kein Bild hinterlegt
              </div>
            )}
            <p className="text-xs text-slate-500">
              KI-Aktionen folgen – Buttons dienen als Platzhalter für spätere API-Calls.
            </p>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm text-slate-600">Noch keine Marketing-Inhalte vorhanden.</p>
      )}
    </section>
  );
}

