import { useLocation } from "wouter";
import {
  ArrowRight, TrendingUp, TrendingDown, Shield, DollarSign,
  ChevronRight, Activity, Waves, GitMerge, Triangle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/navbar";
import { BASIC_PRESETS, ADVANCED_PRESETS } from "@/lib/presets";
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

const HOW_IT_WORKS = [
  { step: "1", title: "Choose a strategy", body: "Pick from 10 preset strategies — basic or advanced — or tune any input yourself." },
  { step: "2", title: "Adjust your inputs", body: "Type numbers directly or use sliders to set strike, premium, expiry, and more." },
  { step: "3", title: "See the payoff", body: "Instantly visualize profit and loss across every possible SPY price at expiry." },
  { step: "4", title: "Review the outcome", body: "Read the plain-English summary — break-even, max profit, max loss, and beginner notes." },
];

function PresetCard({ preset, onLaunch }: { preset: (typeof BASIC_PRESETS)[number]; onLaunch: (id: string) => void }) {
  const Icon = STRATEGY_ICONS[preset.strategy];
  return (
    <Card
      className="cursor-pointer group hover:border-primary/40 hover:shadow-md transition-all duration-150"
      onClick={() => onLaunch(preset.id)}
      data-testid={`card-preset-${preset.id}`}
      tabIndex={0}
      role="button"
      onKeyDown={(e) => e.key === "Enter" && onLaunch(preset.id)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between mb-1">
          <Badge variant="outline" className="text-xs font-mono">{preset.ticker}</Badge>
          <Icon className="h-4 w-4 text-primary" />
        </div>
        <CardTitle className="text-base">{preset.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-xs leading-relaxed mb-3">
          {preset.description}
        </CardDescription>
        <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs text-muted-foreground mb-3">
          <span>SPY</span>
          <span className="text-foreground font-medium font-mono">${preset.inputs.stockPrice}</span>
          <span>Strike</span>
          <span className="text-foreground font-medium font-mono">${preset.inputs.strike}</span>
          {preset.inputs.strike2 && (
            <>
              <span>Strike 2</span>
              <span className="text-foreground font-medium font-mono">${preset.inputs.strike2}</span>
            </>
          )}
          <span>Expiry</span>
          <span className="text-foreground font-medium font-mono">{preset.inputs.expiry}d</span>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary group-hover:gap-2 transition-all">
          Launch preset <ChevronRight className="h-3 w-3" />
        </span>
      </CardContent>
    </Card>
  );
}

export default function Home() {
  const [, setLocation] = useLocation();

  const handlePreset = (presetId: string) => {
    localStorage.setItem("options-lab-launch-preset", presetId);
    setLocation("/lab");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-3xl px-4 sm:px-6 pt-16 pb-12 text-center">
          <Badge variant="secondary" className="mb-4 text-xs font-medium">
            Simulated mode — no real money
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-4 leading-tight">
            Understand options trading{" "}
            <span className="text-primary">before you trade</span>
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto mb-8">
            Options Lab is an interactive sandbox for learning strategies on SPY — visualize payoff curves, simulate scenarios, and build intuition with no real risk.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="lg" onClick={() => setLocation("/lab")} data-testid="button-open-lab" className="gap-2">
              Open the Lab
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="lg" onClick={() => handlePreset("long_call")} data-testid="button-quick-start">
              Quick start with Long Call
            </Button>
          </div>
        </section>

        {/* Basic presets */}
        <section className="mx-auto max-w-5xl px-4 sm:px-6 pb-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
            Basic strategies
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {BASIC_PRESETS.map((preset) => (
              <PresetCard key={preset.id} preset={preset} onLaunch={handlePreset} />
            ))}
          </div>
        </section>

        {/* Advanced presets */}
        <section className="mx-auto max-w-5xl px-4 sm:px-6 pb-16">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
            Advanced strategies
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ADVANCED_PRESETS.map((preset) => (
              <PresetCard key={preset.id} preset={preset} onLaunch={handlePreset} />
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="border-t border-border bg-muted/30">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-8 text-center">
              How it works
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {HOW_IT_WORKS.map((step) => (
                <div key={step.step} className="flex flex-col gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">
                    {step.step}
                  </div>
                  <h3 className="font-semibold text-sm text-foreground">{step.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Key concepts */}
        <section className="mx-auto max-w-4xl px-4 sm:px-6 py-14">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-6">
            Key concepts
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { term: "Call option", def: "The right to buy SPY at a fixed strike price before expiry. You profit when the market rises." },
              { term: "Put option", def: "The right to sell SPY at a fixed strike price before expiry. You profit when the market falls." },
              { term: "Strike price", def: "The agreed price at which you can buy or sell SPY when exercising the option." },
              { term: "Premium", def: "The cost of the option contract — what you pay upfront. Your maximum loss on a long option." },
              { term: "Break-even", def: "The SPY price at expiry where you neither profit nor lose. Multi-leg strategies often have two." },
              { term: "Spread", def: "Buying one option and selling another to reduce cost and define both max profit and max loss." },
            ].map((item) => (
              <div key={item.term} className="flex gap-3 rounded-lg border border-border p-3">
                <div>
                  <p className="text-sm font-semibold text-foreground mb-0.5">{item.term}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.def}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        Options Lab — for educational purposes only. Not financial advice.
      </footer>
    </div>
  );
}
