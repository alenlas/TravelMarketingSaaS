type Props = {
  utilization: number;
};

const STEPS = [0, 20, 40, 60, 80, 100];

export function BlurredOccupancyBar({ utilization }: Props) {
  const percent = Math.round(Math.min(Math.max(utilization * 100, 0), 100));
  const coarse =
    STEPS.reduce((prev, curr) => (Math.abs(curr - percent) < Math.abs(prev - percent) ? curr : prev), 0) ??
    percent;

  return (
    <div>
      <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-slate-900/80 blur-[1px] transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-slate-500">Auslastung ca. {coarse}% (absichtlich ungenau)</p>
    </div>
  );
}

