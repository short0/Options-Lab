import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import {
  TrendingUp, TrendingDown, Shield, DollarSign, Info,
  BookOpen, ChevronDown, AlertTriangle, Zap, Columns2,
  LayoutTemplate
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Navbar } from "@/components/navbar";
import { PayoffChart } from "@/components/payoff-chart";
import { useLabStore, type Mode } from "@/lib/store";
import { PRESETS, getPresetById } from "@/lib/presets";
import { getTradeSummary } from "@/lib/options-math";
import type { StrategyType } from "@/lib/options-math";

const STRATEGY_ICONS: Record<StrategyType, typeof TrendingUp> = {
  long_call: TrendingUp,
  long_put: TrendingDown,
  covered_call: DollarSign,
  protective_put: Shield,
  custom: TrendingUp,
};

const STRATEGY_LABELS: Record<StrategyType, string> = {
  long_call: "Long Call",
  long_put: "Long Put",
  covered_call: "Covered Call",
  protective_put: "Protective Put",
  custom: "Custom",
};

function TermTooltip({ term, children }: { term: string; children: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex items-center gap-0.5 cursor-help border-b border-dashed border-muted-foreground/50">
          {term}
          <Info className="h-2.5 w-2.5 text-muted-foreground" />
        </span>
      </TooltipTrigger>
      <TooltipContent className="max-w-52 text-xs">{children}</TooltipContent>
    </Tooltip>
  );
}

function StatBlock({ label, value, positive, tooltip }: {
  label: string; value: string; positive?: boolean; tooltip?: string
}) {
  const content = (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={`text-sm font-semibold font-mono ${positive === true ? "text-emerald-600 dark:text-emerald-400" : positive === false ? "text-red-600 dark:text-red-400" : "text-foreground"}`}>
        {value}
      </span>
    </div>
  );

  if (!tooltip) return <div>{content}</div>;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="cursor-help">{content}</div>
      </TooltipTrigger>
      <TooltipContent className="max-w-52 text-xs">{tooltip}</TooltipContent>
    </Tooltip>
  );
}

function formatMoney(val: number | "Unlimited") {
  if (val === "Unlimited") return "Unlimited";
  if (Math.abs(val) >= 1000) return `$${(val / 1000).toFixed(2)}k`;
  return `$${Math.abs(val).toFixed(2)}`;
}

export default function Lab() {
  const store = useLabStore();
  const [, setLocation] = useLocation();
  const [showExplanation, setShowExplanation] = useState(false);
  const [activeScenario, setActiveScenario] = useState<number | null>(null);

  const preset = getPresetById(store.lab.presetId);
  const comparePreset = getPresetById(store.lab.comparePresetId);
  const summary = getTradeSummary(store.lab.strategy, store.lab.inputs);
  const StratIcon = STRATEGY_ICONS[store.lab.strategy];

  useEffect(() => {
    const launched = localStorage.getItem("options-lab-launch-preset");
    if (launched) {
      store.setPreset(launched);
      localStorage.removeItem("options-lab-launch-preset");
    }
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "z") {
        e.preventDefault();
        store.redo();
      } else if ((e.metaKey || e.ctrlKey) && e.key === "z") {
        e.preventDefault();
        store.undo();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [store]);

  const handleScenarioClick = useCallback((i: number, price: number) => {
    setActiveScenario(i);
    store.setInputs({ stockPrice: price });
  }, [store]);

  const isLiveMode = store.lab.mode === "live";
  const isCompare = store.lab.viewMode === "compare";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar
        canUndo={store.canUndo}
        canRedo={store.canRedo}
        onUndo={store.undo}
        onRedo={store.redo}
        showLabControls
      />

      {/* Mode badge */}
      {isLiveMode ? (
        <div className="flex items-center justify-center gap-2 py-1.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 text-xs font-medium">
          <Zap className="h-3 w-3" />
          LIVE MODE — Connect your API key in settings
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2 py-1 bg-muted/50 border-b border-border text-muted-foreground text-xs">
          <AlertTriangle className="h-3 w-3" />
          Simulated mode — all outputs are mocked for learning purposes
        </div>
      )}

      <div className="flex-1 flex flex-col lg:flex-row gap-0 overflow-hidden">
        {/* ── LEFT PANEL ── */}
        <aside className="w-full lg:w-72 xl:w-80 border-b lg:border-b-0 lg:border-r border-border overflow-y-auto">
          <div className="p-4 space-y-5">
            {/* Preset selector */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Preset</Label>
              <div className="grid grid-cols-2 gap-1.5">
                {PRESETS.map((p) => {
                  const Icon = STRATEGY_ICONS[p.strategy];
                  return (
                    <button
                      key={p.id}
                      onClick={() => { store.setPreset(p.id); setActiveScenario(null); }}
                      data-testid={`button-select-preset-${p.id}`}
                      className={`flex items-center gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium transition-colors text-left
                        ${store.lab.presetId === p.id
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border hover:border-primary/40 hover:bg-muted/50 text-foreground"
                        }`}
                    >
                      <Icon className="h-3 w-3 shrink-0" />
                      <span className="truncate">{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <Separator />

            {/* Strategy override */}
            <div className="space-y-1.5">
              <Label htmlFor="strategy-select" className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Strategy</Label>
              <Select
                value={store.lab.strategy}
                onValueChange={(v) => store.setStrategy(v as StrategyType)}
              >
                <SelectTrigger id="strategy-select" data-testid="select-strategy" className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="long_call">Long Call</SelectItem>
                  <SelectItem value="long_put">Long Put</SelectItem>
                  <SelectItem value="covered_call">Covered Call</SelectItem>
                  <SelectItem value="protective_put">Protective Put</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Trade inputs */}
            <div className="space-y-4">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Trade Inputs</Label>

              {[
                { key: "stockPrice", label: "Stock Price", min: 50, max: 2000, step: 1, tooltip: "The current market price of the underlying stock." },
                { key: "strike", label: "Strike Price", min: 50, max: 2000, step: 1, tooltip: "The price at which you can buy (call) or sell (put) the stock if you exercise the option." },
                { key: "premium", label: "Premium / share", min: 0.5, max: 50, step: 0.5, tooltip: "The cost per share of the option contract. A standard contract covers 100 shares." },
                { key: "expiry", label: "Days to Expiry", min: 1, max: 180, step: 1, tooltip: "How many days until the option expires. Time decay accelerates as expiry approaches." },
                { key: "quantity", label: "Contracts", min: 1, max: 20, step: 1, tooltip: "Number of option contracts. Each contract controls 100 shares." },
              ].map(({ key, label, min, max, step, tooltip }) => {
                const val = store.lab.inputs[key as keyof typeof store.lab.inputs];
                return (
                  <div key={key} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <TermTooltip term={label}>{tooltip}</TermTooltip>
                      <span className="text-xs font-mono font-medium text-foreground">
                        {key === "expiry" || key === "quantity" ? val : `$${Number(val).toFixed(key === "premium" ? 2 : 0)}`}
                        {key === "expiry" ? "d" : key === "quantity" ? " x" : ""}
                      </span>
                    </div>
                    <Slider
                      min={min} max={max} step={step}
                      value={[Number(val)]}
                      onValueChange={([v]) => store.setInputs({ [key]: v } as never)}
                      data-testid={`slider-${key}`}
                      className="w-full"
                    />
                  </div>
                );
              })}
            </div>

            <Separator />

            {/* Mode toggle */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Mode</Label>
              <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-foreground">
                    {isLiveMode ? "Live LLM" : "Simulated"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isLiveMode ? "Advanced mode" : "Default — no API key needed"}
                  </p>
                </div>
                <Switch
                  checked={isLiveMode}
                  onCheckedChange={(v) => store.setMode(v ? "live" : "simulated" as Mode)}
                  data-testid="switch-mode"
                  aria-label="Toggle live mode"
                />
              </div>
            </div>

            <Separator />

            {/* Notes */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Notes</Label>
              <Textarea
                placeholder="Jot down observations..."
                value={store.lab.notes}
                onChange={(e) => store.setNotes(e.target.value)}
                data-testid="textarea-notes"
                className="text-xs h-20 resize-none"
              />
            </div>
          </div>
        </aside>

        {/* ── CENTER PANEL ── */}
        <main className="flex-1 flex flex-col min-h-0 overflow-y-auto">
          {/* Chart header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <StratIcon className="h-4 w-4 text-primary" />
              <h1 className="text-sm font-semibold text-foreground">
                {STRATEGY_LABELS[store.lab.strategy]}
              </h1>
              <Badge variant="outline" className="text-xs font-mono">{preset.ticker}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={isCompare ? "default" : "outline"}
                size="sm"
                onClick={() => store.setViewMode(isCompare ? "single" : "compare")}
                data-testid="button-compare-toggle"
                className="h-7 text-xs gap-1.5"
              >
                {isCompare ? <LayoutTemplate className="h-3 w-3" /> : <Columns2 className="h-3 w-3" />}
                {isCompare ? "Single" : "Compare"}
              </Button>
            </div>
          </div>

          {/* Compare selector */}
          {isCompare && (
            <div className="px-4 py-2 border-b border-border bg-muted/20 flex items-center gap-3 flex-wrap">
              <span className="text-xs text-muted-foreground">Compare with:</span>
              <div className="flex gap-1.5 flex-wrap">
                {PRESETS.filter((p) => p.id !== store.lab.presetId).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => store.setComparePreset(p.id)}
                    data-testid={`button-compare-preset-${p.id}`}
                    className={`rounded border px-2 py-0.5 text-xs font-medium transition-colors
                      ${store.lab.comparePresetId === p.id
                        ? "border-purple-400 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400"
                        : "border-border hover:border-muted-foreground/40 text-muted-foreground"}`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Payoff chart */}
          <div className="flex-1 px-4 py-4 min-h-64">
            <div className="h-64 sm:h-80 lg:h-full min-h-64">
              <PayoffChart
                strategy={store.lab.strategy}
                inputs={store.lab.inputs}
                compareStrategy={isCompare ? comparePreset.strategy : undefined}
                compareInputs={isCompare ? comparePreset.inputs : undefined}
                compareLabel={isCompare ? comparePreset.name : undefined}
              />
            </div>
          </div>

          {/* Scenarios */}
          <div className="px-4 pb-4 border-t border-border pt-3">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Quick scenarios</p>
            <div className="flex flex-wrap gap-2">
              {preset.scenarios.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleScenarioClick(i, s.stockAtExpiry)}
                  data-testid={`button-scenario-${i}`}
                  className={`rounded-md border px-3 py-1.5 text-xs transition-colors text-left
                    ${activeScenario === i
                      ? "border-primary bg-primary/5 text-primary font-medium"
                      : "border-border hover:border-primary/40 text-muted-foreground hover:text-foreground"}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            {activeScenario !== null && (
              <p className="mt-2 text-xs text-muted-foreground italic">
                {preset.scenarios[activeScenario]?.description}
              </p>
            )}
          </div>
        </main>

        {/* ── RIGHT PANEL ── */}
        <aside className="w-full lg:w-72 xl:w-80 border-t lg:border-t-0 lg:border-l border-border overflow-y-auto">
          <div className="p-4 space-y-4">
            {/* Trade summary */}
            <Card className="border-border shadow-none">
              <CardHeader className="pb-2 pt-3 px-4">
                <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Trade Summary</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 grid grid-cols-2 gap-3">
                <StatBlock
                  label="Break-even"
                  value={`$${summary.breakEven.toFixed(2)}`}
                  tooltip="The stock price at expiry where you neither profit nor lose."
                />
                <StatBlock
                  label="Max Profit"
                  value={summary.maxProfit === "Unlimited" ? "Unlimited" : `+${formatMoney(summary.maxProfit)}`}
                  positive
                  tooltip="The most you can make on this trade."
                />
                <StatBlock
                  label="Max Loss"
                  value={`-${formatMoney(summary.maxLoss)}`}
                  positive={false}
                  tooltip="The worst-case loss if the trade goes against you."
                />
                <StatBlock
                  label="Premium Paid"
                  value={`$${(store.lab.inputs.premium * 100 * store.lab.inputs.quantity).toFixed(0)}`}
                  tooltip="Total cost of the option contract (premium × 100 shares × contracts)."
                />
                <StatBlock
                  label="Expiry"
                  value={`${store.lab.inputs.expiry} days`}
                  tooltip="Days until the option contract expires."
                />
                <StatBlock
                  label="Contracts"
                  value={`${store.lab.inputs.quantity} × 100 sh`}
                  tooltip="Each contract controls 100 shares of the underlying stock."
                />
              </CardContent>
            </Card>

            {/* Risk/reward */}
            <Card className="border-border shadow-none">
              <CardHeader className="pb-1 pt-3 px-4">
                <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Risk / Reward</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Max loss</span>
                  <span className="font-mono text-red-600 dark:text-red-400">-{formatMoney(summary.maxLoss)}</span>
                </div>
                <div className="relative h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="absolute left-0 top-0 h-full rounded-full bg-emerald-500"
                    style={{
                      width: summary.maxProfit === "Unlimited"
                        ? "100%"
                        : `${Math.min(100, (Number(summary.maxProfit) / (Number(summary.maxProfit) + summary.maxLoss)) * 100)}%`
                    }}
                  />
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Max profit</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400">
                    {summary.maxProfit === "Unlimited" ? "Unlimited" : `+${formatMoney(summary.maxProfit)}`}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Explain this setup */}
            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full gap-2 text-xs h-8 justify-start"
                onClick={() => setShowExplanation(!showExplanation)}
                data-testid="button-explain-setup"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Explain this setup
                <ChevronDown className={`h-3 w-3 ml-auto transition-transform ${showExplanation ? "rotate-180" : ""}`} />
              </Button>
              {showExplanation && (
                <Card className="border-primary/20 bg-primary/3 shadow-none">
                  <CardContent className="p-3">
                    <p className="text-xs text-foreground/80 leading-relaxed">
                      {preset.mockedExplanation}
                    </p>
                    {isLiveMode && (
                      <div className="mt-2 flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 rounded p-2">
                        <Zap className="h-3 w-3 mt-0.5 shrink-0" />
                        <span>Live LLM explanation would appear here once API key is connected.</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Beginner notes */}
            <Card className="border-border shadow-none bg-muted/20">
              <CardHeader className="pb-1 pt-3 px-4">
                <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                  <Info className="h-3 w-3" />
                  Beginner notes
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-2 text-xs text-muted-foreground">
                {store.lab.strategy === "long_call" && (
                  <>
                    <p>A call is "in the money" (ITM) when the stock price is above the strike. Out of the money (OTM) when below.</p>
                    <p>Time decay (theta) works against you — every day that passes, the option loses a little value even if the stock stays flat.</p>
                  </>
                )}
                {store.lab.strategy === "long_put" && (
                  <>
                    <p>A put is "in the money" (ITM) when the stock price is below the strike. Out of the money (OTM) when above.</p>
                    <p>Puts become more expensive when market volatility is high — traders pay more for protection during uncertain times.</p>
                  </>
                )}
                {store.lab.strategy === "covered_call" && (
                  <>
                    <p>You already own the shares — the call you sell is "covered" by your existing stock position.</p>
                    <p>This is one of the most conservative options strategies. It's popular with long-term investors seeking income.</p>
                  </>
                )}
                {store.lab.strategy === "protective_put" && (
                  <>
                    <p>Think of a protective put like car insurance — you hope you never need it, but you're glad it's there if you do.</p>
                    <p>The cost of protection (premium) reduces your overall returns, so it's worth weighing the trade-off.</p>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </aside>
      </div>
    </div>
  );
}
