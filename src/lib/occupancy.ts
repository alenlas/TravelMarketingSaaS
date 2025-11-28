export type StatusLevel = "ROT" | "GELB" | "GRUEN";

export type OccupancyBucket =
  | "VERY_LOW"
  | "LOW"
  | "MEDIUM"
  | "HIGH";

export const STATUS_META: Record<
  StatusLevel,
  { label: string; description: string; color: string }
> = {
  ROT: {
    label: "Unterbucht – Aktion nötig",
    description: "Schnelle Marketingmaßnahmen einleiten.",
    color: "bg-red-100 text-red-800 border-red-200",
  },
  GELB: {
    label: "Mittel – beobachten",
    description: "Weiter beobachten, leichte Impulse setzen.",
    color: "bg-amber-100 text-amber-800 border-amber-200",
  },
  GRUEN: {
    label: "Gut gebucht – keine Aktion",
    description: "Aktuell kein zusätzlicher Bedarf.",
    color: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
};

const BUCKETS: Record<
  OccupancyBucket,
  { maxRatio: number; label: string; coarsePercent: number }
> = {
  VERY_LOW: { maxRatio: 0.25, label: "Sehr niedrig", coarsePercent: 20 },
  LOW: { maxRatio: 0.5, label: "Niedrig", coarsePercent: 40 },
  MEDIUM: { maxRatio: 0.75, label: "Mittel", coarsePercent: 60 },
  HIGH: { maxRatio: 1.01, label: "Hoch", coarsePercent: 80 },
};

export type OccupancyInfo = {
  ratio: number;
  bucket: OccupancyBucket;
  bucketLabel: string;
  coarsePercent: number;
  status: StatusLevel;
  statusLabel: string;
  statusDescription: string;
};

export function getStatusFromRatio(ratio: number): StatusLevel {
  if (ratio <= 0.45) return "ROT";
  if (ratio <= 0.7) return "GELB";
  return "GRUEN";
}

export function getOccupancyInfo(capacity: number, bookedCount: number) {
  const safeCapacity = Math.max(capacity, 1);
  const ratio = Math.min(bookedCount / safeCapacity, 1);
  const bucket =
    (Object.entries(BUCKETS).find(([, meta]) => ratio <= meta.maxRatio)?.[0] as
      | OccupancyBucket
      | undefined) ?? "HIGH";
  const meta = BUCKETS[bucket];
  const status = getStatusFromRatio(ratio);
  const statusMeta = STATUS_META[status];

  return {
    ratio,
    bucket,
    bucketLabel: meta.label,
    coarsePercent: meta.coarsePercent,
    status,
    statusLabel: statusMeta.label,
    statusDescription: statusMeta.description,
  } satisfies OccupancyInfo;
}

export function getCoarsePercent(capacity: number, bookedCount: number) {
  const safeCapacity = Math.max(capacity, 1);
  const ratio = Math.min(Math.max(bookedCount / safeCapacity, 0), 1);
  const percent = Math.round((ratio * 100) / 20) * 20;
  return Math.min(100, Math.max(0, percent));
}

