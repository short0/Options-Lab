import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ReferenceLine,
  Legend,
} from "recharts";
import { calculatePayoff, getTradeSummary, type StrategyType, type TradeInputs } from "@/lib/options-math";

interface PayoffChartProps {
  strategy: StrategyType;
  inputs: TradeInputs;
  compareStrategy?: StrategyType;
  compareInputs?: TradeInputs;
  compareLabel?: string;
}

function fmtCurrency(val: number) {
  if (Math.abs(val) >= 1000) return `$${(val / 1000).toFixed(1)}k`;
  return `$${val.toFixed(0)}`;
}

function fmtPrice(val: number) {
  return `$${val.toFixed(0)}`;
}

const CustomTooltip = ({
  active, payload, label,
}: {
  active?: boolean;
  payload?: { value: number; name: string; color: string }[];
  label?: number;
}) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-md text-sm">
      <p className="font-medium text-foreground mb-1">SPY @ {fmtPrice(label ?? 0)}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: entry.color }} className="text-xs font-mono">
          {entry.name}: {entry.value >= 0 ? "+" : ""}{fmtCurrency(entry.value)}
        </p>
      ))}
    </div>
  );
};

export function PayoffChart({ strategy, inputs, compareStrategy, compareInputs, compareLabel }: PayoffChartProps) {
  const primaryData = calculatePayoff(strategy, inputs);
  const summary = getTradeSummary(strategy, inputs);
  const compareData = compareStrategy && compareInputs
    ? calculatePayoff(compareStrategy, compareInputs)
    : null;

  const len = Math.min(primaryData.length, compareData?.length ?? primaryData.length);
  const mergedData = primaryData.slice(0, len).map((point, i) => ({
    price: point.price,
    pl: Math.round(point.pl),
    comparePl: compareData ? Math.round(compareData[i]?.pl ?? 0) : undefined,
  }));

  const allPl = mergedData.flatMap((d) => [d.pl, d.comparePl ?? d.pl]);
  const minPl = Math.min(...allPl);
  const maxPl = Math.max(...allPl);
  const pad = Math.max(Math.abs(maxPl - minPl) * 0.12, 150);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={mergedData} margin={{ top: 10, right: 20, left: 0, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.5} />
        <XAxis
          dataKey="price"
          tickFormatter={fmtPrice}
          tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tickFormatter={fmtCurrency}
          tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
          axisLine={false}
          tickLine={false}
          domain={[minPl - pad, maxPl + pad]}
          width={60}
        />
        <RechartsTooltip content={<CustomTooltip />} />
        {compareData && <Legend wrapperStyle={{ fontSize: 12, paddingTop: 4 }} />}

        {/* Zero line */}
        <ReferenceLine y={0} stroke="hsl(var(--border))" strokeWidth={1.5} />

        {/* Current price */}
        <ReferenceLine
          x={inputs.stockPrice}
          stroke="hsl(var(--muted-foreground))"
          strokeWidth={1}
          strokeDasharray="2 4"
          label={{ value: "Current", position: "insideTopLeft", fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
        />

        {/* Break-even(s) */}
        <ReferenceLine
          x={summary.breakEven}
          stroke="hsl(43 74% 50%)"
          strokeWidth={1.5}
          strokeDasharray="5 3"
          label={{ value: `BE $${summary.breakEven.toFixed(1)}`, position: "insideTopRight", fontSize: 10, fill: "hsl(43 74% 40%)" }}
        />
        {summary.breakEven2 !== undefined && (
          <ReferenceLine
            x={summary.breakEven2}
            stroke="hsl(43 74% 50%)"
            strokeWidth={1.5}
            strokeDasharray="5 3"
            label={{ value: `BE $${summary.breakEven2.toFixed(1)}`, position: "insideTopLeft", fontSize: 10, fill: "hsl(43 74% 40%)" }}
          />
        )}

        {/* Primary payoff line */}
        <Line
          type="monotone"
          dataKey="pl"
          name="P&L"
          stroke="hsl(221 83% 50%)"
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 4, fill: "hsl(221 83% 50%)" }}
        />

        {/* Compare line */}
        {compareData && (
          <Line
            type="monotone"
            dataKey="comparePl"
            name={compareLabel ?? "Compare"}
            stroke="hsl(280 65% 60%)"
            strokeWidth={2.5}
            strokeDasharray="7 3"
            dot={false}
            activeDot={{ r: 4, fill: "hsl(280 65% 60%)" }}
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  );
}
