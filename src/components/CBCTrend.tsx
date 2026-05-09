import {
  LineChart,
  Line,
  ReferenceArea,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { CBCComponentWithTrend } from "../lib/types";

interface CBCTrendProps {
  item: CBCComponentWithTrend;
}

export default function CBCTrend({ item }: CBCTrendProps) {
  if (item.trend.length < 2) return null;

  const { low, high } = item.latest.referenceRange;
  const values = item.trend.map((t) => t.value);
  const allValues = [
    ...values,
    ...(low !== null ? [low] : []),
    ...(high !== null ? [high] : []),
  ];
  const yMin = Math.min(...allValues) * 0.9;
  const yMax = Math.max(...allValues) * 1.1;

  const data = item.trend.map((t) => ({
    date: new Date(t.date).toLocaleDateString(),
    value: t.value,
  }));

  return (
    <div className="h-16 w-36">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
          <YAxis domain={[yMin, yMax]} hide />
          {low !== null && high !== null && (
            <ReferenceArea y1={low} y2={high} fill="#d1fae5" fillOpacity={0.5} />
          )}
          <Line
            type="monotone"
            dataKey="value"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ r: 2, fill: "#3b82f6" }}
          />
          <Tooltip
            contentStyle={{ fontSize: "12px", padding: "4px 8px" }}
            formatter={(val: number) => [val, item.component.name]}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
