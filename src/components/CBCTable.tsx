import type { CBCComponentWithTrend } from "../lib/types";

interface CBCTableProps {
  data: CBCComponentWithTrend[];
}

function formatRefRangeValue(value: number): string {
  // Preserve at least one decimal place so 11.0 renders as "11.0" not "11"
  if (Number.isInteger(value)) {
    return value.toFixed(1);
  }
  return String(value);
}

function FlagBadge({ flag }: { flag: "H" | "L" | "N" | null }) {
  if (!flag || flag === "N") return null;
  const color = flag === "H" ? "text-red-600 bg-red-50" : "text-blue-600 bg-blue-50";
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${color}`}>
      {flag}
    </span>
  );
}

export default function CBCTable({ data }: CBCTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-left text-gray-500 uppercase text-xs">
            <th className="px-4 py-3">Component</th>
            <th className="px-4 py-3">Value</th>
            <th className="px-4 py-3">Units</th>
            <th className="px-4 py-3">Reference Range</th>
            <th className="px-4 py-3">Flag</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => {
            const isAbnormal =
              row.latest.interpretation === "H" ||
              row.latest.interpretation === "L";
            return (
              <tr
                key={row.component.loincCode}
                className={`border-b border-gray-100 ${isAbnormal ? "bg-yellow-50" : ""}`}
              >
                <td className="px-4 py-3 font-medium text-gray-900">
                  {row.component.name}
                </td>
                <td
                  className={`px-4 py-3 font-mono ${
                    row.latest.interpretation === "H"
                      ? "text-red-600 font-bold"
                      : row.latest.interpretation === "L"
                        ? "text-blue-600 font-bold"
                        : "text-gray-900"
                  }`}
                >
                  {row.latest.value !== null ? row.latest.value : "—"}
                </td>
                <td className="px-4 py-3 text-gray-500">{row.latest.unit}</td>
                <td className="px-4 py-3 text-gray-500">
                  {row.latest.referenceRange.low !== null &&
                  row.latest.referenceRange.high !== null
                    ? `${formatRefRangeValue(row.latest.referenceRange.low)} - ${formatRefRangeValue(row.latest.referenceRange.high)}`
                    : "—"}
                </td>
                <td className="px-4 py-3">
                  <FlagBadge flag={row.latest.interpretation} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
