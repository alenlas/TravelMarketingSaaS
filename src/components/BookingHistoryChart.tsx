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

export type BookingHistoryPoint = {
  date: string;
  value: number;
};

type Props = {
  data: BookingHistoryPoint[];
};

function formatTooltipValue(value?: number) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "–";
  }
  return `ca. ${value} % Auslastung`;
}

export function BookingHistoryChart({ data }: Props) {
  if (data.length < 2) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white/80 p-6 text-sm text-slate-600 shadow-sm">
        Noch keine ausreichenden Daten zur Buchungsentwicklung vorhanden.
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm">
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 12, right: 24, left: 0, bottom: 12 }}>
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
            domain={[0, 100]}
            tickCount={6}
            tickFormatter={(value) => `${value}%`}
            stroke="#94A3B8"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            formatter={(value) => formatTooltipValue(value as number)}
            labelStyle={{ color: "#0F172A", fontWeight: 600 }}
            contentStyle={{
              borderRadius: 16,
              borderColor: "#E2E8F0",
              fontSize: 12,
            }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#0F172A"
            strokeWidth={3}
            dot={{ stroke: "#0F172A", strokeWidth: 2, r: 4, fill: "#fff" }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
      <p className="mt-4 text-xs text-slate-500">
        Verlauf der Nachfrage (normalisiert, Datenschutzfreundlich – keine exakten Buchungszahlen)
      </p>
    </div>
  );
}

