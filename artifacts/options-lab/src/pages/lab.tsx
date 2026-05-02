import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import {
  TrendingUp, TrendingDown, Shield, DollarSign, Info,
  BookOpen, ChevronDown, AlertTriangle, Zap, Columns2,
  LayoutTemplate, Activity, GitMerge, Triangle, Waves
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Navbar } from "@/components/navbar";
import { PayoffChart } from "@/components/payoff-chart";
import { NumberField } from "@/components/number-field";
import { useLabStore, type Mode } from "@/lib/store";
import { PRESETS, BASIC_PRESETS, ADVANCED_PRESETS, getPresetById } from "@/lib/presets";
import { getTradeSummary } from "@/lib/options-math";
import {
  STRATEGY_META, STRATEGY_INPUT_CONFIGS, DEFAULT_INPUTS_BY_STRATEGY,
  GROUP_LABELS, type StrategyGroup
} from "@/lib/strategy-configs";
import type { StrategyType } from "@/lib/options-math";

const STRATEGY_ICONS: Record<StrategyType, typeof TrendingUp> = {
  long_call: TrendingUp,
  long_put: TrendingDown,
  covered_call: DollarSign,
  protective_put: Shield,
  bull_call_spread: Activity,
  bear_put_spread: Activity,
  long_straddle: Waves,
  long_strangle: Waves,
  iron_condor: GitMerge,
  butterfly_spread: Triangle,
  custom: TrendingUp,
};

const GROUPS: StrategyGroup[] = ["basic", "spread", "volatility", "complex"];

function StatBlock({ label, value, positive, tooltip }: {
  label: string; value: string; positive?: boolean; tooltip?: string
}) {
  const content = (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={`text-sm font-semibold font-mono ${
        positive === true ? "text-emerald-600 dark:text-emerald-400"
        : positive === false ? "text-red-600 dark:text-red-400"
        : "text-foreground"}`}>
        {value}
      </span>
    </div>
  );
  if (!tooltip) return <div>{content}</div>;
  return (
    <Tooltip>
      <TooltipTrigger asChild><div className="cursor-help">{content}</div></TooltipTrigger>
      <TooltipContent className="max-w-52 text-xs">{tooltip}</TooltipContent>
    </Tooltip>
  );
}

function formatMoney(val: number | "Unlimited") {
  if (val === "Unlimited") return "Unlimited";
  const n = Math.abs(val as number);
  if (n >= 1000) return `$${(n / 1000).toFixed(2)}k`;
  return `$${n.toFixed(2)}`;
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
  const meta = STRATEGY_META[store.lab.strategy];
  const inputConfigs = STRATEGY_INPUT_CONFIGS[store.lab.strategy];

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
        e.preventDefault(); store.redo();
      } else if ((e.metaKey || e.ctrlKey) && e.key === "z") {
        e.preventDefault(); store.undo();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [store]);

  const handleScenarioClick = useCallback((i: number, price: number) => {
    setActiveScenario(i);
    store.setInputs({ stockPrice: price });
  }, [store]);

  const handleStrategyChange = (strategy: StrategyType) => {
    const defaults = DEFAULT_INPUTS_BY_STRATEGY[strategy];
    store.setStrategy(strategy);
    store.setInputs(defaults);
    setActiveScenario(null);
  };

  const isLiveMode = store.lab.mode === "live";
  const isCompare = store.lab.viewMode === "compare";
  const hasBreakEven2 = summary.breakEven2 !== undefined;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar
        canUndo={store.canUndo}
        canRedo={store.canRedo}
        onUndo={store.undo}
        onRedo={store.redo}
        showLabControls
      />

      {isLiveMode ? (
        <div className="flex items-center justify-center gap-2 py-1.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 text-xs font-medium">
          <Zap className="h-3 w-3" />
          LIVE MODE — Connect your API key to enable live explanations
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2 py-1 bg-muted/50 border-b border-border text-muted-foreground text-xs">
          <AlertTriangle className="h-3 w-3" />
          Simulated mode — all outputs are mocked for learning purposes
        </div>
      )}

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">

        {/* ── LEFT PANEL ── */}
        <aside className="w-full lg:w-72 xl:w-80 border-b lg:border-b-0 lg:border-r border-border overflow-y-auto shrink-0">
          <div className="p-4 space-y-4">

            {/* Preset groups */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Presets</Label>
              <div className="space-y-2">
                <p className="text-[10px] font-medium text-muted-foreground/70 uppercase tracking-wider">Basic</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {BASIC_PRESETS.map((p) => {
                    const Icon = STRATEGY_ICONS[p.strategy];
                    return (
                      <button
                        key={p.id}
                        onClick={() => { store.setPreset(p.id); setActiveScenario(null); }}
                        data-testid={`button-select-preset-${p.id}`}
                        className={`flex items-center gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium transition-colors text-left
                          ${store.lab.presetId === p.id
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-border hover:border-primary/40 hover:bg-muted/50 text-foreground"}`}
                      >
                        <Icon className="h-3 w-3 shrink-0" />
                        <span className="truncate">{p.name}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] font-medium text-muted-foreground/70 uppercase tracking-wider pt-1">Advanced</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {ADVANCED_PRESETS.map((p) => {
                    const Icon = STRATEGY_ICONS[p.strategy];
                    return (
                      <button
                        key={p.id}
                        onClick={() => { store.setPreset(p.id); setActiveScenario(null); }}
                        data-testid={`button-select-preset-${p.id}`}
                        className={`flex items-center gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium transition-colors text-left
                          ${store.lab.presetId === p.id
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-border hover:border-primary/40 hover:bg-muted/50 text-foreground"}`}
                      >
                        <Icon className="h-3 w-3 shrink-0" />
                        <span className="truncate">{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <Separator />

            {/* Strategy selector (grouped) */}
            <div className="space-y-1.5">
              <Label htmlFor="strategy-select" className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Strategy</Label>
              <Select value={store.lab.strategy} onValueChange={(v) => handleStrategyChange(v as StrategyType)}>
                <SelectTrigger id="strategy-select" data-testid="select-strategy" className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GROUPS.map((group) => {
                    const strategies = Object.entries(STRATEGY_META)
                      .filter(([, m]) => m.group === group && !["custom"].includes(m.label.toLowerCase().replace(/ /g, "_")))
                      .filter(([k]) => k !== "custom");
                    if (strategies.length === 0) return null;
                    return (
                      <div key={group}>
                        <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          {GROUP_LABELS[group]}
                        </div>
                        {strategies.map(([key, m]) => (
                          <SelectItem key={key} value={key} className="text-xs">
                            {m.label}
                          </SelectItem>
                        ))}
                      </div>
                    );
                  })}
                </SelectContent>
              </Select>
              <p className="text-[10px] text-muted-foreground">{meta.tagline}</p>
            </div>

            <Separator />

            {/* Dynamic trade inputs */}
            <div className="space-y-3">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Trade Inputs</Label>
              {inputConfigs.map((def) => (
                <NumberField
                  key={def.key}
                  def={def}
                  value={store.lab.inputs[def.key] as number | undefined}
                  onChange={(val) => store.setInputs({ [def.key]: val })}
                  showSlider
                />
              ))}
            </div>

            <Separator />

            {/* Mode toggle */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Mode</Label>
              <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-foreground">{isLiveMode ? "Live LLM" : "Simulated"}</p>
                  <p className="text-xs text-muted-foreground">{isLiveMode ? "Advanced mode" : "Default — no API key needed"}</p>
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
              <h1 className="text-sm font-semibold text-foreground">{meta.label}</h1>
              <Badge variant="outline" className="text-xs font-mono">SPY</Badge>
              {preset.isAdvanced && (
                <Badge variant="secondary" className="text-[10px]">Advanced</Badge>
              )}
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
        <aside className="w-full lg:w-72 xl:w-80 border-t lg:border-t-0 lg:border-l border-border overflow-y-auto shrink-0">
          <div className="p-4 space-y-4">

            {/* Trade summary */}
            <Card className="border-border shadow-none">
              <CardHeader className="pb-2 pt-3 px-4">
                <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Trade Summary</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 grid grid-cols-2 gap-3">
                {hasBreakEven2 ? (
                  <>
                    <StatBlock label="Break-even (up)" value={`$${summary.breakEven.toFixed(2)}`} tooltip="Upper break-even — SPY must exceed this to profit on the upside." />
                    <StatBlock label="Break-even (dn)" value={`$${summary.breakEven2!.toFixed(2)}`} tooltip="Lower break-even — SPY must fall below this to profit on the downside." />
                  </>
                ) : (
                  <StatBlock label="Break-even" value={`$${summary.breakEven.toFixed(2)}`} tooltip="The SPY price at expiry where you neither profit nor lose." />
                )}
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
                {summary.netCost !== undefined && (
                  <StatBlock
                    label={summary.creditOrDebit === "credit" ? "Net Credit" : "Net Debit"}
                    value={`$${Math.abs(summary.netCost).toFixed(0)}`}
                    positive={summary.creditOrDebit === "credit"}
                    tooltip={summary.creditOrDebit === "credit"
                      ? "Premium received upfront. This is your max profit if the spread expires worthless."
                      : "Total premium paid. This is your maximum loss."}
                  />
                )}
                <StatBlock label="Expiry" value={`${store.lab.inputs.expiry} days`} tooltip="Days until the options expire." />
                <StatBlock label="Contracts" value={`${store.lab.inputs.quantity} × 100 sh`} tooltip="Each contract controls 100 shares." />
              </CardContent>
            </Card>

            {/* Risk/reward bar */}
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
                    className="absolute left-0 top-0 h-full rounded-full bg-emerald-500 transition-all"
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
                <Card className="border-primary/20 shadow-none">
                  <CardContent className="p-3">
                    <p className="text-xs text-foreground/80 leading-relaxed">{preset.mockedExplanation}</p>
                    {isLiveMode && (
                      <div className="mt-2 flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 rounded p-2">
                        <Zap className="h-3 w-3 mt-0.5 shrink-0" />
                        <span>Live LLM explanation would appear here once an API key is connected.</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Beginner notes */}
            {meta.beginner.length > 0 && (
              <Card className="border-border shadow-none bg-muted/20">
                <CardHeader className="pb-1 pt-3 px-4">
                  <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                    <Info className="h-3 w-3" />
                    Beginner notes
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-2 text-xs text-muted-foreground">
                  {meta.beginner.map((note, i) => (
                    <p key={i}>{note}</p>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </aside>

      </div>
    </div>
  );
}
