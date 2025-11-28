"use client";

type Props = {
  label: string;
};

export function MarketingCtaButton({ label }: Props) {
  return (
    <button
      type="button"
      onClick={() => console.info("TODO: Integrate AI campaign flow")}
      className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
    >
      {label}
    </button>
  );
}

