import { STATUS_META, type StatusLevel } from "@/lib/occupancy";
import { cn } from "@/lib/utils";

const STATUS_SYMBOL: Record<StatusLevel, string> = {
  ROT: "🔴",
  GELB: "🟡",
  GRUEN: "🟢",
};

type Props = {
  status: StatusLevel;
};

export function StatusBadge({ status }: Props) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold uppercase tracking-wide",
        meta.color,
      )}
    >
      <span aria-hidden>{STATUS_SYMBOL[status]}</span>
      {meta.label}
    </span>
  );
}

