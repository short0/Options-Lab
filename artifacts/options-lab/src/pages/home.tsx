import { useLocation } from "wouter";
import { ArrowRight, TrendingUp, TrendingDown, Shield, DollarSign, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/navbar";
import { PRESETS } from "@/lib/presets";

const STRATEGY_ICONS = {
  long_call: TrendingUp,
  long_put: TrendingDown,
  covered_call: DollarSign,
  protective_put: Shield,
  custom: TrendingUp,
};

const HOW_IT_WORKS = [
  { step: "1", title: "Choose a strategy", body: "Pick from preset strategies or build your own from scratch." },
  { step: "2", title: "Adjust your inputs", body: "Set the stock price, strike, premium, and expiry to match your scenario." },
  { step: "3", title: "See the payoff", body: "Instantly visualize profit and loss across every possible price at expiry." },
  { step: "4", title: "Review the outcome", body: "Read the plain-English summary — break-even, max profit, and max loss." },
];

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
            Options Lab is an interactive sandbox where you can explore strategies, visualize payoff curves, and learn how calls and puts work — all with mocked data, no real risk.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              size="lg"
              onClick={() => setLocation("/lab")}
              data-testid="button-open-lab"
              className="gap-2"
            >
              Open the Lab
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => handlePreset("long_call")}
              data-testid="button-quick-start"
            >
              Quick start with Long Call
            </Button>
          </div>
        </section>

        {/* Presets */}
        <section className="mx-auto max-w-5xl px-4 sm:px-6 pb-16">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
            Start with a preset
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PRESETS.map((preset) => {
              const Icon = STRATEGY_ICONS[preset.strategy];
              return (
                <Card
                  key={preset.id}
                  className="cursor-pointer group hover:border-primary/40 hover:shadow-md transition-all duration-150"
                  onClick={() => handlePreset(preset.id)}
                  data-testid={`card-preset-${preset.id}`}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => e.key === "Enter" && handlePreset(preset.id)}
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
                      <span>Stock</span><span className="text-foreground font-medium font-mono">${preset.inputs.stockPrice}</span>
                      <span>Strike</span><span className="text-foreground font-medium font-mono">${preset.inputs.strike}</span>
                      <span>Premium</span><span className="text-foreground font-medium font-mono">${preset.inputs.premium}</span>
                      <span>Expiry</span><span className="text-foreground font-medium font-mono">{preset.inputs.expiry}d</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-primary group-hover:gap-2 transition-all">
                      Launch preset <ChevronRight className="h-3 w-3" />
                    </span>
                  </CardContent>
                </Card>
              );
            })}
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

        {/* Concepts glossary */}
        <section className="mx-auto max-w-4xl px-4 sm:px-6 py-14">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-6">
            Key concepts
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { term: "Call option", def: "The right to buy a stock at a fixed price (the strike) before a specific date. You profit when the stock rises." },
              { term: "Put option", def: "The right to sell a stock at a fixed price before a specific date. You profit when the stock falls." },
              { term: "Strike price", def: "The agreed price at which you can buy or sell the stock when exercising the option." },
              { term: "Premium", def: "The cost of the option contract — what you pay upfront. This is your maximum loss on a long option." },
              { term: "Break-even", def: "The stock price at expiry where you neither profit nor lose. Every cent above (for calls) is pure gain." },
              { term: "Expiry", def: "The date the option contract expires. After this date, the option is worthless if not exercised." },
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
