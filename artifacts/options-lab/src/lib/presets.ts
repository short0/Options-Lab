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
  isAdvanced?: boolean;
}

export const PRESETS: Preset[] = [
  {
    id: "long_call",
    name: "Long Call",
    ticker: "SPY",
    strategy: "long_call",
    description: "Bet that SPY will rise above the strike before expiry. Risk is limited to the premium paid.",
    inputs: { stockPrice: 555, strike: 560, premium: 4.5, expiry: 30, quantity: 1 },
    scenarios: [
      { label: "SPY drops to $540", stockAtExpiry: 540, description: "Call expires worthless. You lose the full $450 premium." },
      { label: "SPY flat at $555", stockAtExpiry: 555, description: "SPY didn't move. Call expires worthless — lose the premium." },
      { label: "Break-even $564.50", stockAtExpiry: 564.5, description: "You recover exactly what you paid in premium." },
      { label: "Modest gain at $570", stockAtExpiry: 570, description: "Call is $10 in the money. Solid profit on the leverage." },
      { label: "Strong move to $580", stockAtExpiry: 580, description: "Significant gain. This is where leverage really works." },
    ],
    mockedExplanation:
      "A Long Call gives you the right to buy SPY at $560 before expiry in 30 days. You pay $4.50/share ($450 total) — that's your maximum possible loss. If SPY stays below $560, the option expires worthless. Above your break-even of $564.50, every dollar SPY gains is pure profit with no cap on upside. This strategy profits from bullish momentum on the S&P 500 with strictly defined risk.",
  },
  {
    id: "long_put",
    name: "Long Put",
    ticker: "SPY",
    strategy: "long_put",
    description: "Bet that SPY will fall below the strike before expiry — or hedge your portfolio.",
    inputs: { stockPrice: 555, strike: 550, premium: 5.2, expiry: 30, quantity: 1 },
    scenarios: [
      { label: "SPY drops to $530", stockAtExpiry: 530, description: "Put pays off well. Profit from the broad market decline." },
      { label: "Moderate drop to $540", stockAtExpiry: 540, description: "Put is in the money and profitable." },
      { label: "Break-even $544.80", stockAtExpiry: 544.8, description: "You recover exactly your premium cost." },
      { label: "SPY flat at $555", stockAtExpiry: 555, description: "Put expires worthless. You lose the premium." },
      { label: "SPY rallies to $570", stockAtExpiry: 570, description: "Put expires worthless. Premium is your only loss." },
    ],
    mockedExplanation:
      "A Long Put gives you the right to sell SPY at $550 before expiry. You pay $5.20/share ($520 total). You profit when SPY falls below your break-even of $544.80. SPY puts are widely used to hedge a broad stock portfolio — like buying insurance on the whole market — or as a directional bet that the S&P 500 will decline.",
  },
  {
    id: "covered_call",
    name: "Covered Call",
    ticker: "SPY",
    strategy: "covered_call",
    description: "Own SPY shares and sell a call to collect premium income. Caps your upside in exchange for cash now.",
    inputs: { stockPrice: 555, strike: 560, premium: 6.0, expiry: 30, quantity: 1 },
    scenarios: [
      { label: "SPY drops to $540", stockAtExpiry: 540, description: "Stock loss partially offset by $600 premium collected." },
      { label: "Flat at $555", stockAtExpiry: 555, description: "Call expires worthless. Keep the $600 premium as income." },
      { label: "Slight rise to $560", stockAtExpiry: 560, description: "SPY at strike. Max profit zone — best possible outcome." },
      { label: "SPY rises to $568", stockAtExpiry: 568, description: "Call exercised. Shares sold at $560 — you miss the extra $8." },
      { label: "Strong rally to $580", stockAtExpiry: 580, description: "Shares called away at $560. You gave up $20 of upside." },
    ],
    mockedExplanation:
      "A Covered Call means you own 100 shares of SPY at $555 and sell someone the right to buy them at $560, collecting $6.00/share ($600) immediately. If SPY stays below $560, you keep the shares and the premium. If SPY rises above $560, your shares get called away. Max profit is $1,100 (the $5 appreciation + $6 premium). Popular income strategy for SPY holders who expect modest or flat market movement.",
  },
  {
    id: "protective_put",
    name: "Protective Put",
    ticker: "SPY",
    strategy: "protective_put",
    description: "Own SPY shares and buy a put to limit downside — insurance on the whole market.",
    inputs: { stockPrice: 555, strike: 540, premium: 8.0, expiry: 30, quantity: 1 },
    scenarios: [
      { label: "Market crash to $510", stockAtExpiry: 510, description: "Put activates. Max loss capped at $2,300 no matter how far it falls." },
      { label: "Drop to $530", stockAtExpiry: 530, description: "Put limits your loss significantly versus holding unprotected." },
      { label: "Break-even $563", stockAtExpiry: 563, description: "You recover all costs including the $800 premium." },
      { label: "Flat at $555", stockAtExpiry: 555, description: "Market unchanged. You paid $800 for protection you didn't need." },
      { label: "Rally to $575", stockAtExpiry: 575, description: "Market gained. Put expires worthless but you captured the upside." },
    ],
    mockedExplanation:
      "A Protective Put means you own 100 SPY shares at $555 and buy a put with a $540 strike for $8.00/share ($800 total). No matter how far SPY falls, you can sell at $540. Max loss is capped at $2,300. On the upside, you keep all gains beyond your $563 break-even. Ideal when you're bullish long-term but want protection against a short-term correction.",
  },

  // ── ADVANCED STRATEGIES ──────────────────────────────────────────────────

  {
    id: "bull_call_spread",
    name: "Bull Call Spread",
    ticker: "SPY",
    strategy: "bull_call_spread",
    description: "Buy a call at a lower strike, sell a call at a higher strike. Bullish but with reduced cost and capped gain.",
    inputs: { stockPrice: 555, strike: 555, strike2: 565, premium: 6.0, premium2: 2.5, expiry: 30, quantity: 1 },
    isAdvanced: true,
    scenarios: [
      { label: "SPY drops to $540", stockAtExpiry: 540, description: "Both calls expire worthless. Net debit ($350) is your full loss." },
      { label: "At short strike $565", stockAtExpiry: 565, description: "Maximum profit zone — spread fully paid off." },
      { label: "Break-even $558.50", stockAtExpiry: 558.5, description: "You recover the net debit exactly." },
      { label: "SPY at $560", stockAtExpiry: 560, description: "Long call is in the money, partial profit." },
      { label: "SPY above $565", stockAtExpiry: 575, description: "Still max profit — upside is capped at the short strike." },
    ],
    mockedExplanation:
      "A Bull Call Spread on SPY: you buy the $555 call for $6.00 and sell the $565 call for $2.50. Net cost is $3.50/share ($350 total) — your maximum loss. If SPY exceeds $565 at expiry, your max profit is $6.50/share ($650). The short call reduces your entry cost but caps your gain. This is a defined risk, defined reward bullish play — cheaper than a naked long call.",
  },
  {
    id: "bear_put_spread",
    name: "Bear Put Spread",
    ticker: "SPY",
    strategy: "bear_put_spread",
    description: "Buy a put at a higher strike, sell a put at a lower strike. Bearish with lower cost and capped gain.",
    inputs: { stockPrice: 555, strike: 545, strike2: 555, premium: 2.0, premium2: 6.5, expiry: 30, quantity: 1 },
    isAdvanced: true,
    scenarios: [
      { label: "SPY rallies to $570", stockAtExpiry: 570, description: "Both puts expire worthless. Net debit ($450) is your full loss." },
      { label: "At long strike $555", stockAtExpiry: 555, description: "Long put is at the money — approaching the profit zone." },
      { label: "Break-even $550.50", stockAtExpiry: 550.5, description: "You recover the net debit exactly." },
      { label: "SPY drops to $548", stockAtExpiry: 548, description: "Partial profit — spread is in the money." },
      { label: "SPY below $545", stockAtExpiry: 535, description: "Maximum profit — spread fully paid off." },
    ],
    mockedExplanation:
      "A Bear Put Spread on SPY: you buy the $555 put for $6.50 and sell the $545 put for $2.00. Net cost is $4.50/share ($450 total) — your maximum loss. If SPY falls below $545 at expiry, max profit is $5.50/share ($550). Cheaper than a naked long put, but gain is capped. Ideal when you expect a moderate decline rather than a crash.",
  },
  {
    id: "long_straddle",
    name: "Long Straddle",
    ticker: "SPY",
    strategy: "long_straddle",
    description: "Buy both a call and put at the same strike. Profit from a big move in either direction.",
    inputs: { stockPrice: 555, strike: 555, premium: 5.5, premium2: 5.0, expiry: 30, quantity: 1 },
    isAdvanced: true,
    scenarios: [
      { label: "Big crash to $530", stockAtExpiry: 530, description: "Put way in the money — solid profit on the downside." },
      { label: "Lower break-even $544.50", stockAtExpiry: 544.5, description: "Recover total premium on the way down." },
      { label: "SPY flat at $555", stockAtExpiry: 555, description: "Worst case — both options expire worthless. Lose full premium." },
      { label: "Upper break-even $565.50", stockAtExpiry: 565.5, description: "Recover total premium on the way up." },
      { label: "Big rally to $580", stockAtExpiry: 580, description: "Call way in the money — solid profit on the upside." },
    ],
    mockedExplanation:
      "A Long Straddle on SPY at $555: you buy the $555 call for $5.50 and the $555 put for $5.00, paying $10.50 total ($1,050 per contract). You profit if SPY moves more than $10.50 in either direction by expiry. If SPY stays near $555, you lose the full premium. This strategy is popular before major events (Fed meetings, earnings) when you expect a big move but aren't sure which direction.",
  },
  {
    id: "long_strangle",
    name: "Long Strangle",
    ticker: "SPY",
    strategy: "long_strangle",
    description: "Buy an OTM call and OTM put. Cheaper than a straddle but needs a bigger move to profit.",
    inputs: { stockPrice: 555, strike: 540, strike2: 570, premium: 3.0, premium2: 3.5, expiry: 30, quantity: 1 },
    isAdvanced: true,
    scenarios: [
      { label: "Big crash to $520", stockAtExpiry: 520, description: "Put deep in the money. Strong profit on the downside." },
      { label: "Lower break-even $533.50", stockAtExpiry: 533.5, description: "Recover total premium on the way down." },
      { label: "SPY in range $540–$570", stockAtExpiry: 555, description: "Dead zone — both options OTM. Full premium loss." },
      { label: "Upper break-even $576.50", stockAtExpiry: 576.5, description: "Recover total premium on the way up." },
      { label: "Big rally to $590", stockAtExpiry: 590, description: "Call deep in the money. Strong profit on the upside." },
    ],
    mockedExplanation:
      "A Long Strangle on SPY: you buy the $540 put for $3.00 and the $570 call for $3.50, paying $6.50 total ($650 per contract). Cheaper than a straddle, but SPY needs to move more than $16.50 to be profitable. There's a 'dead zone' between $540 and $570 where both options expire worthless. Good when you expect a very large move — like from a major macro event — but want a lower entry cost than a straddle.",
  },
  {
    id: "iron_condor",
    name: "Iron Condor",
    ticker: "SPY",
    strategy: "iron_condor",
    description: "Sell an OTM put spread and call spread simultaneously. Collect premium when SPY stays in a range.",
    inputs: { stockPrice: 555, strike: 535, strike2: 575, strike3: 15, premium: 2.5, expiry: 30, quantity: 1 },
    isAdvanced: true,
    scenarios: [
      { label: "SPY crashes to $505", stockAtExpiry: 505, description: "Below the long put. Maximum loss on the put spread." },
      { label: "SPY at short put $535", stockAtExpiry: 535, description: "Approaching danger zone — put spread starting to hurt." },
      { label: "SPY in range $535–$575", stockAtExpiry: 555, description: "Perfect outcome — both spreads expire worthless. Keep full credit." },
      { label: "SPY at short call $575", stockAtExpiry: 575, description: "Approaching danger zone — call spread starting to hurt." },
      { label: "SPY rallies to $600", stockAtExpiry: 600, description: "Above the long call. Maximum loss on the call spread." },
    ],
    mockedExplanation:
      "An Iron Condor on SPY: you sell the $535 put and $575 call (collecting premium) while buying the $520 put and $590 call (paying for protection). You collect $2.50/share ($250 total) as a net credit. You keep this profit if SPY stays between $535 and $575 at expiry. Max loss is $12.50/share ($1,250) if SPY blows through either wing. A popular strategy in low-volatility environments.",
  },
  {
    id: "butterfly_spread",
    name: "Butterfly Spread",
    ticker: "SPY",
    strategy: "butterfly_spread",
    description: "Buy low and high strikes, sell 2 middle strikes. Maximum profit if SPY pins exactly at the middle.",
    inputs: { stockPrice: 555, strike: 540, strike2: 555, premium: 1.5, expiry: 30, quantity: 1 },
    isAdvanced: true,
    scenarios: [
      { label: "SPY stays below $540", stockAtExpiry: 530, description: "All calls expire worthless. Lose the $150 net debit." },
      { label: "Lower break-even $541.50", stockAtExpiry: 541.5, description: "Recover net debit on the way up." },
      { label: "SPY pins at $555", stockAtExpiry: 555, description: "Maximum profit — spread is fully in the money." },
      { label: "Upper break-even $568.50", stockAtExpiry: 568.5, description: "Recover net debit on the way down from the peak." },
      { label: "SPY above $570", stockAtExpiry: 578, description: "Spread collapses. Lose the $150 net debit." },
    ],
    mockedExplanation:
      "A Butterfly Spread on SPY: buy the $540 call, sell two $555 calls, and buy the $570 call (symmetric wings). Net cost is $1.50/share ($150 total) — your maximum loss. Maximum profit of $13.50/share ($1,350) occurs if SPY pins exactly at $555 at expiry. The payoff tapers to zero at both wing strikes. Excellent risk/reward ratio — very low entry cost for the potential gain — but requires precise price prediction.",
  },
];

export const getPresetById = (id: string) => PRESETS.find((p) => p.id === id) ?? PRESETS[0];
export const BASIC_PRESETS = PRESETS.filter((p) => !p.isAdvanced);
export const ADVANCED_PRESETS = PRESETS.filter((p) => p.isAdvanced);
