import type { StrategyType, TradeInputs } from "./options-math";

export interface Scenario {
  label: string;
  stockAtExpiry: number;
  description: string;
}

export interface Preset {
  id: string;
  name: string;
  ticker: string;
  strategy: StrategyType;
  description: string;
  inputs: TradeInputs;
  scenarios: Scenario[];
  mockedExplanation: string;
}

export const PRESETS: Preset[] = [
  {
    id: "long_call",
    name: "Long Call",
    ticker: "SPY",
    strategy: "long_call",
    description: "Bet that SPY will rise above the strike price before expiry. Risk is limited to the premium paid.",
    inputs: { stockPrice: 555, strike: 560, premium: 4.5, expiry: 30, quantity: 1 },
    scenarios: [
      { label: "SPY drops to $540", stockAtExpiry: 540, description: "Call expires worthless. You lose the full premium." },
      { label: "SPY flat at $555", stockAtExpiry: 555, description: "SPY didn't move. Still lose premium." },
      { label: "At break-even $564.50", stockAtExpiry: 564.5, description: "You recover exactly what you paid." },
      { label: "Modest gain at $570", stockAtExpiry: 570, description: "Nice profit — call is in the money." },
      { label: "Strong move to $580", stockAtExpiry: 580, description: "Significant gain. Leverage works in your favor." },
    ],
    mockedExplanation:
      "A Long Call gives you the right to buy SPY at $560 before the option expires in 30 days. You pay $4.50 per share ($450 total) as the premium — that's your maximum loss. If SPY stays below $560, the option expires worthless. If SPY rises above $564.50 (your break-even), you start making profit. The higher it goes, the more you make — with no cap on your upside. This strategy profits from bullish momentum on the S&P 500 with defined, limited risk.",
  },
  {
    id: "long_put",
    name: "Long Put",
    ticker: "SPY",
    strategy: "long_put",
    description: "Bet that SPY will fall below the strike price before expiry. Useful as market insurance or a bearish bet.",
    inputs: { stockPrice: 555, strike: 550, premium: 5.2, expiry: 30, quantity: 1 },
    scenarios: [
      { label: "SPY drops to $530", stockAtExpiry: 530, description: "Put pays off well. You profit from the broad market decline." },
      { label: "Moderate drop to $540", stockAtExpiry: 540, description: "Put is in the money and profitable." },
      { label: "At break-even $544.80", stockAtExpiry: 544.8, description: "You recover exactly your premium cost." },
      { label: "SPY flat at $555", stockAtExpiry: 555, description: "Put expires worthless. You lose the premium." },
      { label: "SPY rises to $570", stockAtExpiry: 570, description: "Put expires worthless. Premium is your only loss." },
    ],
    mockedExplanation:
      "A Long Put gives you the right to sell SPY at $550 before the option expires. You pay $5.20 per share ($520 total). This strategy profits when SPY falls below your break-even of $544.80. If SPY stays above $550, the put expires worthless and you lose your premium. SPY puts are widely used to hedge a broad stock portfolio — like buying insurance on the whole market — or as a directional bet that the S&P 500 will decline.",
  },
  {
    id: "covered_call",
    name: "Covered Call",
    ticker: "SPY",
    strategy: "covered_call",
    description: "Own SPY shares and sell a call to collect premium income. Caps your upside in exchange for immediate cash.",
    inputs: { stockPrice: 555, strike: 560, premium: 6.0, expiry: 30, quantity: 1 },
    scenarios: [
      { label: "SPY drops to $540", stockAtExpiry: 540, description: "Stock loss partially offset by premium collected." },
      { label: "Flat at $555", stockAtExpiry: 555, description: "Call expires worthless. Keep the $600 premium as income." },
      { label: "Slight rise to $560", stockAtExpiry: 560, description: "SPY at strike. Max profit zone — call expires at-the-money." },
      { label: "SPY rises to $568", stockAtExpiry: 568, description: "Call gets exercised. Shares sold at $560 — you miss the extra gain." },
      { label: "Strong rally to $580", stockAtExpiry: 580, description: "Shares called away at $560. You wish you hadn't sold the call." },
    ],
    mockedExplanation:
      "A Covered Call means you own 100 shares of SPY at $555 and sell someone the right to buy them at $560. In exchange, you collect $6.00 per share ($600) immediately. If SPY stays below $560, you keep the shares and the premium — free income. If SPY rises above $560, your shares get 'called away' at $560, and you miss any gains above that. Your maximum profit is $1,100 (the $5 price increase + $6 premium). This is a popular income strategy for SPY holders who expect modest or flat market movement.",
  },
  {
    id: "protective_put",
    name: "Protective Put",
    ticker: "SPY",
    strategy: "protective_put",
    description: "Own SPY shares and buy a put to limit downside risk. Like buying insurance on the whole market.",
    inputs: { stockPrice: 555, strike: 540, premium: 8.0, expiry: 30, quantity: 1 },
    scenarios: [
      { label: "Market crash to $510", stockAtExpiry: 510, description: "Put activates. Your maximum loss is capped at $2,300." },
      { label: "Drop to $530", stockAtExpiry: 530, description: "Put limits your loss. Without it you'd lose much more." },
      { label: "At break-even $563", stockAtExpiry: 563, description: "You recover all costs including premium paid." },
      { label: "Flat at $555", stockAtExpiry: 555, description: "Market unchanged. You paid $800 for protection — like an insurance premium." },
      { label: "Rally to $575", stockAtExpiry: 575, description: "Market gained. Put expires worthless but you captured the upside." },
    ],
    mockedExplanation:
      "A Protective Put means you own 100 shares of SPY at $555 and buy a put with a $540 strike for $8.00 per share ($800 total). This acts as a floor — no matter how far the market falls, you can sell your SPY shares for $540. Your maximum loss is capped at $2,300 (the $15 between current price and strike, plus the $8 premium). On the upside, you keep all gains beyond the $563 break-even point. This strategy is ideal when you're bullish long-term but want protection against a short-term market correction.",
  },
];

export const getPresetById = (id: string) => PRESETS.find((p) => p.id === id) ?? PRESETS[0];
