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
    ticker: "AAPL",
    strategy: "long_call",
    description: "Bet that a stock will rise above the strike price before expiry. Risk is limited to the premium paid.",
    inputs: { stockPrice: 180, strike: 185, premium: 4.5, expiry: 30, quantity: 1 },
    scenarios: [
      { label: "Stock drops to $170", stockAtExpiry: 170, description: "Call expires worthless. You lose the full premium." },
      { label: "Stock flat at $180", stockAtExpiry: 180, description: "Stock didn't move. Still lose premium." },
      { label: "At break-even $189.50", stockAtExpiry: 189.5, description: "You recover exactly what you paid." },
      { label: "Modest gain at $195", stockAtExpiry: 195, description: "Nice profit — call is in the money." },
      { label: "Big move to $200", stockAtExpiry: 200, description: "Significant gain. Leverage works in your favor." },
    ],
    mockedExplanation:
      "A Long Call gives you the right to buy AAPL at $185 before the option expires in 30 days. You pay $4.50 per share ($450 total) as the premium — that's your maximum loss. If AAPL stays below $185, the option expires worthless. If AAPL rises above $189.50 (your break-even), you start making profit. The higher it goes, the more you make — with no cap on your upside. This strategy profits from bullish momentum with defined, limited risk.",
  },
  {
    id: "long_put",
    name: "Long Put",
    ticker: "TSLA",
    strategy: "long_put",
    description: "Bet that a stock will fall below the strike price before expiry. Useful as insurance or a bearish bet.",
    inputs: { stockPrice: 250, strike: 245, premium: 5.2, expiry: 30, quantity: 1 },
    scenarios: [
      { label: "Big drop to $230", stockAtExpiry: 230, description: "Put pays off well. You profit from the decline." },
      { label: "Moderate drop $240", stockAtExpiry: 240, description: "Put is in the money and profitable." },
      { label: "At break-even $239.80", stockAtExpiry: 239.8, description: "You recover exactly your premium cost." },
      { label: "Stock flat at $250", stockAtExpiry: 250, description: "Put expires worthless. You lose the premium." },
      { label: "Stock rises to $260", stockAtExpiry: 260, description: "Put expires worthless. Premium is your only loss." },
    ],
    mockedExplanation:
      "A Long Put gives you the right to sell TSLA at $245 before the option expires. You pay $5.20 per share ($520 total). This strategy profits when TSLA falls below your break-even of $239.80. If TSLA stays above $245, the put expires worthless and you lose your premium. Puts are often used to hedge an existing stock position — like buying insurance on shares you own — or as a directional bet that a stock will decline.",
  },
  {
    id: "covered_call",
    name: "Covered Call",
    ticker: "MSFT",
    strategy: "covered_call",
    description: "Own the stock and sell a call to collect premium income. Caps your upside in exchange for immediate cash.",
    inputs: { stockPrice: 420, strike: 425, premium: 6.0, expiry: 30, quantity: 1 },
    scenarios: [
      { label: "Stock drops to $410", stockAtExpiry: 410, description: "Stock loss partially offset by premium collected." },
      { label: "Flat at $420", stockAtExpiry: 420, description: "Call expires worthless. Keep the $600 premium as income." },
      { label: "Slight rise to $425", stockAtExpiry: 425, description: "Stock at strike. Max profit zone — call expires at-the-money." },
      { label: "Stock rises to $430", stockAtExpiry: 430, description: "Call gets exercised. Stock sold at $425 — you miss the extra gain." },
      { label: "Big jump to $440", stockAtExpiry: 440, description: "Stock called away at $425. You wish you hadn't sold the call." },
    ],
    mockedExplanation:
      "A Covered Call means you own 100 shares of MSFT at $420 and sell someone the right to buy them at $425. In exchange, you collect $6.00 per share ($600) immediately. If MSFT stays below $425, you keep the shares and the premium — free income. If MSFT rises above $425, your shares get 'called away' at $425, and you miss any gains above that. Your maximum profit is $1,100 (the $5 price increase + $6 premium). This is a popular income strategy for stock holders who expect modest or flat price movement.",
  },
  {
    id: "protective_put",
    name: "Protective Put",
    ticker: "NVDA",
    strategy: "protective_put",
    description: "Own the stock and buy a put to limit downside risk. Like buying insurance on your shares.",
    inputs: { stockPrice: 875, strike: 860, premium: 12.0, expiry: 30, quantity: 1 },
    scenarios: [
      { label: "Crash to $840", stockAtExpiry: 840, description: "Put activates. Your maximum loss is capped at $2,700." },
      { label: "Drop to $855", stockAtExpiry: 855, description: "Put limits your loss. Without it you'd lose much more." },
      { label: "At break-even $887", stockAtExpiry: 887, description: "You recover all costs including premium paid." },
      { label: "Flat at $875", stockAtExpiry: 875, description: "Stock unchanged. You paid $1,200 for protection you didn't need — like an insurance policy." },
      { label: "Rally to $910", stockAtExpiry: 910, description: "Stock gained. Put expires worthless but you captured the upside." },
    ],
    mockedExplanation:
      "A Protective Put means you own 100 shares of NVDA at $875 and buy a put with a $860 strike for $12.00 per share ($1,200 total). This acts as a floor — no matter how far NVDA falls, you can sell your shares for $860. Your maximum loss is capped at $2,700 (the $15 between current price and strike, plus the $12 premium). On the upside, you keep all gains beyond the $887 break-even point. This strategy is ideal when you want to hold a stock for its long-term potential but are nervous about short-term downside.",
  },
];

export const getPresetById = (id: string) => PRESETS.find((p) => p.id === id) ?? PRESETS[0];
