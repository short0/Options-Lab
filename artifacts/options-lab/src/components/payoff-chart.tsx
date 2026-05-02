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
import { calculatePayoff, type StrategyType, type TradeInputs, getTradeSummary } from "@/lib/options-math";

interface PayoffChartProps {
  strategy: StrategyType;
  inputs: TradeInputs;
  compareStrategy?: StrategyType;
  compareInputs?: TradeInputs;
  compareLabel?: string;
}

function formatCurrency(val: number) {
  if (Math.abs(val) >= 1000) return `$${(val / 1000).toFixed(1)}k`;
  return `$${val.toFixed(0)}`;
}

function formatPrice(val: number) {
  return `$${val.toFixed(0)}`;
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string; color: string }[]; label?: number }) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-md text-sm">
      <p className="font-medium text-foreground mb-1">Stock @ {formatPrice(label ?? 0)}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: entry.color }} className="text-xs">
          {entry.name}: {entry.value >= 0 ? "+" : ""}{formatCurrency(entry.value)}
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

  const mergedData = primaryData.map((point, i) => ({
    price: Math.round(point.price * 100) / 100,
    pl: Math.round(point.pl),
    comparePl: compareData ? Math.round(compareData[i]?.pl ?? 0) : undefined,
  }));

  const allPl = mergedData.flatMap((d) => [d.pl, d.comparePl ?? d.pl]);
  const minPl = Math.min(...allPl);
  const maxPl = Math.max(...allPl);
  const padding = Math.max(Math.abs(maxPl - minPl) * 0.1, 100);

  const showLegend = !!compareStrategy;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={mergedData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.6} />
        <XAxis
          dataKey="price"
          tickFormatter={formatPrice}
          tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tickFormatter={formatCurrency}
          tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
          axisLine={false}
          tickLine={false}
          domain={[minPl - padding, maxPl + padding]}
          width={56}
        />
        <RechartsTooltip content={<CustomTooltip />} />
        {showLegend && <Legend wrapperStyle={{ fontSize: 12 }} />}

        <ReferenceLine y={0} stroke="hsl(var(--border))" strokeWidth={1.5} />
        <ReferenceLine
          x={summary.breakEven}
          stroke="hsl(43 74% 50%)"
          strokeWidth={1.5}
          strokeDasharray="4 3"
          label={{ value: `BE $${summary.breakEven.toFixed(2)}`, position: "insideTopRight", fontSize: 10, fill: "hsl(43 74% 45%)" }}
        />
        <ReferenceLine
          x={inputs.stockPrice}
          stroke="hsl(var(--muted-foreground))"
          strokeWidth={1}
          strokeDasharray="2 3"
          label={{ value: "Current", position: "insideTopLeft", fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
        />

        <defs>
          <linearGradient id="plGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(142 71% 45%)" stopOpacity={0.3} />
            <stop offset="50%" stopColor="hsl(142 71% 45%)" stopOpacity={0.05} />
          </linearGradient>
        </defs>

        <Line
          type="monotone"
          dataKey="pl"
          name="P&L"
          stroke="hsl(221 83% 50%)"
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 4, fill: "hsl(221 83% 50%)" }}
        />

        {compareData && (
          <Line
            type="monotone"
            dataKey="comparePl"
            name={compareLabel ?? "Compare"}
            stroke="hsl(280 65% 60%)"
            strokeWidth={2.5}
            strokeDasharray="6 3"
            dot={false}
            activeDot={{ r: 4, fill: "hsl(280 65% 60%)" }}
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  );
}
