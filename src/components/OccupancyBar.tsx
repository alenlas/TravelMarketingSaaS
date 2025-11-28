import type { OccupancyBucket } from "@/lib/occupancy";
import { cn } from "@/lib/utils";

const SEGMENTS: { key: OccupancyBucket; label: string }[] = [
  { key: "VERY_LOW", label: "Sehr niedrig" },
  { key: "LOW", label: "Niedrig" },
  { key: "MEDIUM", label: "Mittel" },
  { key: "HIGH", label: "Hoch" },
];

type Props = {
  bucket: OccupancyBucket;
  label: string;
  coarsePercent: number;
};

export function OccupancyBar({ bucket, label, coarsePercent }: Props) {
  return (
    <div className="space-y-2">
      <div className="flex gap-1">
        {SEGMENTS.map((segment) => (
          <div
            key={segment.key}
            className={cn(
              "h-2 flex-1 rounded-full bg-slate-200 transition-all",
              segment.key === bucket && "bg-slate-900 drop-shadow-sm",
            )}
            aria-hidden
          />
        ))}
      </div>
      <div className="text-xs text-slate-600">
        Auslastung ca. {coarsePercent}% · {label} (absichtlich ungenau)
      </div>
    </div>
  );
}

