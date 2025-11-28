"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Props = {
  data: { date: string; bookedCount: number }[];
  daysUntil: number | null;
  summary: string;
  expectedPercent: number;
  actualPercent: number;
};

export function BookingPerformanceCard({
  data,
  daysUntil,
  summary,
  expectedPercent,
  actualPercent,
}: Props) {
  const hasData = data.length > 0;

  return (
    <section className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm">
      <div className="flex flex-col gap-1">
        <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Buchungsverlauf</p>
        <h3 className="text-lg font-semibold text-slate-900">Performance im Zeitverlauf</h3>
      </div>

      <div className="mt-4 h-64 w-full">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 24, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                dataKey="date"
                stroke="#94A3B8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                minTickGap={24}
              />
              <YAxis
                stroke="#94A3B8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 16,
                  borderColor: "#E2E8F0",
                  fontSize: 12,
                }}
                labelStyle={{ color: "#0F172A", fontWeight: 600 }}
                formatter={(value) => [`${value} Buchungen`, "Stand"]}
              />
              <Line
                type="monotone"
                dataKey="bookedCount"
                stroke="#0F172A"
                strokeWidth={3}
                dot={{ stroke: "#0F172A", strokeWidth: 2, r: 4, fill: "#fff" }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
            Noch keine Historie vorhanden.
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-4 rounded-2xl bg-slate-50/70 p-4 text-sm text-slate-600 md:grid-cols-3">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Tage bis Termin</p>
          <p className="text-lg font-semibold text-slate-900">
            {daysUntil !== null ? (daysUntil <= 0 ? "Heute" : `${daysUntil} Tage`) : "k. A."}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Erwartete Füllung</p>
          <p className="text-lg font-semibold text-slate-900">ca. {expectedPercent}%</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Aktuell</p>
          <p className="text-lg font-semibold text-slate-900">ca. {actualPercent}%</p>
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-600">{summary}</p>
      <p className="mt-2 text-xs text-slate-500">
        Tooltip zeigt absolute Buchungsstände – nur intern sichtbar.
      </p>
    </section>
  );
}

