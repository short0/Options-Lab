import type { TradeInputs, StrategyType } from "./options-math";

export interface InputFieldDef {
  key: keyof TradeInputs;
  label: string;
  min: number;
  max: number;
  step: number;
  tooltip: string;
  format: "price" | "premium" | "days" | "count";
  optional?: boolean;
}

const SPY_PRICE = 555;

const SHARED: Record<string, InputFieldDef> = {
  stockPrice: {
    key: "stockPrice", label: "SPY Price", min: 300, max: 750, step: 0.5,
    format: "price", tooltip: "Current price of SPY. Used as the center of the payoff chart.",
  },
  expiry: {
    key: "expiry", label: "Days to Expiry", min: 1, max: 180, step: 1,
    format: "days", tooltip: "Days until the option contract expires. Longer expiry = more time value.",
  },
  quantity: {
    key: "quantity", label: "Contracts", min: 1, max: 20, step: 1,
    format: "count", tooltip: "Number of contracts. Each contract controls 100 shares.",
  },
};

export type StrategyGroup = "basic" | "spread" | "volatility" | "complex";

export interface StrategyMeta {
  label: string;
  group: StrategyGroup;
  tagline: string;
  beginner: string[];
}

export const STRATEGY_META: Record<StrategyType, StrategyMeta> = {
  long_call: {
    label: "Long Call", group: "basic",
    tagline: "Bullish bet with limited risk",
    beginner: [
      "A call is \"in the money\" (ITM) when SPY is above the strike. Out of the money (OTM) when below.",
      "Time decay (theta) works against you — each day that passes, the option loses value even if SPY stays flat.",
    ],
  },
  long_put: {
    label: "Long Put", group: "basic",
    tagline: "Bearish or hedging with limited risk",
    beginner: [
      "A put is \"in the money\" (ITM) when SPY is below the strike. Out of the money (OTM) when above.",
      "Puts get more expensive during volatile markets — traders pay more for downside protection.",
    ],
  },
  covered_call: {
    label: "Covered Call", group: "basic",
    tagline: "Income strategy on shares you hold",
    beginner: [
      "You already own the shares — the call you sell is \"covered\" by your existing SPY position.",
      "One of the most conservative strategies. Popular with long-term investors seeking extra income.",
    ],
  },
  protective_put: {
    label: "Protective Put", group: "basic",
    tagline: "Insurance for your SPY holdings",
    beginner: [
      "Think of a protective put like insurance — you hope you never need it, but it's there if you do.",
      "The premium you pay reduces your net returns, so weigh the cost of protection against the risk.",
    ],
  },
  bull_call_spread: {
    label: "Bull Call Spread", group: "spread",
    tagline: "Bullish with capped cost and capped gain",
    beginner: [
      "You buy a lower-strike call and sell a higher-strike call. The short call lowers your net cost.",
      "Unlike a naked long call, your max profit is capped at the upper strike — in exchange for a cheaper entry.",
    ],
  },
  bear_put_spread: {
    label: "Bear Put Spread", group: "spread",
    tagline: "Bearish with reduced cost and capped gain",
    beginner: [
      "You buy a higher-strike put and sell a lower-strike put. The short put offsets your premium cost.",
      "Defined risk on both sides — cheaper than a naked long put, but with a capped maximum gain.",
    ],
  },
  long_straddle: {
    label: "Long Straddle", group: "volatility",
    tagline: "Profit from big moves in either direction",
    beginner: [
      "You buy both a call and a put at the same strike. You profit if SPY makes a big move either way.",
      "The direction doesn't matter — you need the move to be larger than the total premium you paid.",
    ],
  },
  long_strangle: {
    label: "Long Strangle", group: "volatility",
    tagline: "Cheaper volatility bet with wider break-evens",
    beginner: [
      "Like a straddle, but you use out-of-the-money options. Cheaper to enter, but needs a bigger move to profit.",
      "You buy an OTM put and an OTM call. There's a \"dead zone\" between the strikes where you lose premium.",
    ],
  },
  iron_condor: {
    label: "Iron Condor", group: "complex",
    tagline: "Collect premium when SPY stays in a range",
    beginner: [
      "You sell an OTM put spread and an OTM call spread simultaneously, collecting a net credit.",
      "You profit when SPY stays between your two short strikes until expiry. Maximum profit is the credit received.",
    ],
  },
  butterfly_spread: {
    label: "Butterfly Spread", group: "complex",
    tagline: "Profit if SPY pins near a specific price",
    beginner: [
      "Buy a low-strike call, sell two middle-strike calls, buy a high-strike call. Max profit at the middle strike.",
      "Very low risk — ideal when you expect SPY to be near a specific price at expiry.",
    ],
  },
  custom: {
    label: "Custom", group: "basic",
    tagline: "Build your own strategy",
    beginner: [],
  },
};

export const GROUP_LABELS: Record<StrategyGroup, string> = {
  basic: "Basic",
  spread: "Spreads",
  volatility: "Volatility",
  complex: "Multi-Leg",
};

export const STRATEGY_INPUT_CONFIGS: Record<StrategyType, InputFieldDef[]> = {
  long_call: [
    SHARED.stockPrice,
    { key: "strike", label: "Strike Price", min: 300, max: 750, step: 0.5, format: "price", tooltip: "The price at which you have the right to buy SPY." },
    { key: "premium", label: "Premium / share", min: 0.5, max: 40, step: 0.5, format: "premium", tooltip: "Cost of the call option per share. Your max loss." },
    SHARED.expiry, SHARED.quantity,
  ],
  long_put: [
    SHARED.stockPrice,
    { key: "strike", label: "Strike Price", min: 300, max: 750, step: 0.5, format: "price", tooltip: "The price at which you have the right to sell SPY." },
    { key: "premium", label: "Premium / share", min: 0.5, max: 40, step: 0.5, format: "premium", tooltip: "Cost of the put option per share. Your max loss." },
    SHARED.expiry, SHARED.quantity,
  ],
  covered_call: [
    SHARED.stockPrice,
    { key: "strike", label: "Strike Price", min: 300, max: 750, step: 0.5, format: "price", tooltip: "The strike of the call you sell. If SPY exceeds this, your shares get called away." },
    { key: "premium", label: "Premium Received", min: 0.5, max: 40, step: 0.5, format: "premium", tooltip: "Premium received for selling the call. This is your income and reduces effective cost basis." },
    SHARED.expiry, SHARED.quantity,
  ],
  protective_put: [
    SHARED.stockPrice,
    { key: "strike", label: "Strike Price", min: 300, max: 750, step: 0.5, format: "price", tooltip: "Your downside floor — SPY can't cost you more than this if you exercise the put." },
    { key: "premium", label: "Premium / share", min: 0.5, max: 40, step: 0.5, format: "premium", tooltip: "Cost of the put. This is the price of your insurance." },
    SHARED.expiry, SHARED.quantity,
  ],
  bull_call_spread: [
    SHARED.stockPrice,
    { key: "strike", label: "Long Call Strike", min: 300, max: 750, step: 0.5, format: "price", tooltip: "Strike of the call you buy (lower strike). You pay premium for this." },
    { key: "strike2", label: "Short Call Strike", min: 300, max: 750, step: 0.5, format: "price", tooltip: "Strike of the call you sell (higher strike). Premium received offsets cost." },
    { key: "premium", label: "Long Call Premium", min: 0.5, max: 40, step: 0.5, format: "premium", tooltip: "Premium paid for the lower-strike call you buy." },
    { key: "premium2", label: "Short Call Premium", min: 0.5, max: 40, step: 0.5, format: "premium", optional: true, tooltip: "Premium received for selling the higher-strike call. Reduces your net cost." },
    SHARED.expiry, SHARED.quantity,
  ],
  bear_put_spread: [
    SHARED.stockPrice,
    { key: "strike2", label: "Long Put Strike", min: 300, max: 750, step: 0.5, format: "price", tooltip: "Strike of the put you buy (higher strike). You pay premium for this." },
    { key: "strike", label: "Short Put Strike", min: 300, max: 750, step: 0.5, format: "price", tooltip: "Strike of the put you sell (lower strike). Premium received offsets cost." },
    { key: "premium2", label: "Long Put Premium", min: 0.5, max: 40, step: 0.5, format: "premium", tooltip: "Premium paid for the higher-strike put you buy." },
    { key: "premium", label: "Short Put Premium", min: 0.5, max: 40, step: 0.5, format: "premium", optional: true, tooltip: "Premium received for selling the lower-strike put. Reduces your net cost." },
    SHARED.expiry, SHARED.quantity,
  ],
  long_straddle: [
    SHARED.stockPrice,
    { key: "strike", label: "ATM Strike", min: 300, max: 750, step: 0.5, format: "price", tooltip: "The at-the-money strike for both the call and put you buy." },
    { key: "premium", label: "Call Premium", min: 0.5, max: 40, step: 0.5, format: "premium", tooltip: "Premium paid for the call option at the ATM strike." },
    { key: "premium2", label: "Put Premium", min: 0.5, max: 40, step: 0.5, format: "premium", optional: true, tooltip: "Premium paid for the put option at the ATM strike." },
    SHARED.expiry, SHARED.quantity,
  ],
  long_strangle: [
    SHARED.stockPrice,
    { key: "strike", label: "Put Strike (lower)", min: 300, max: 750, step: 0.5, format: "price", tooltip: "OTM put strike. SPY must fall below this minus premium to profit on the downside." },
    { key: "strike2", label: "Call Strike (upper)", min: 300, max: 750, step: 0.5, format: "price", tooltip: "OTM call strike. SPY must rise above this plus premium to profit on the upside." },
    { key: "premium", label: "Put Premium", min: 0.5, max: 20, step: 0.5, format: "premium", tooltip: "Premium paid for the OTM put." },
    { key: "premium2", label: "Call Premium", min: 0.5, max: 20, step: 0.5, format: "premium", optional: true, tooltip: "Premium paid for the OTM call." },
    SHARED.expiry, SHARED.quantity,
  ],
  iron_condor: [
    SHARED.stockPrice,
    { key: "strike", label: "Short Put Strike", min: 300, max: 750, step: 0.5, format: "price", tooltip: "Strike of the put you sell (lower bound of the profit zone)." },
    { key: "strike2", label: "Short Call Strike", min: 300, max: 750, step: 0.5, format: "price", tooltip: "Strike of the call you sell (upper bound of the profit zone)." },
    { key: "strike3", label: "Wing Width", min: 2, max: 50, step: 1, format: "price", tooltip: "How far out the long legs are from the short strikes. Defines your max loss." },
    { key: "premium", label: "Net Credit / share", min: 0.5, max: 20, step: 0.25, format: "premium", tooltip: "Total premium received for the entire iron condor position. This is your max profit per share." },
    SHARED.expiry, SHARED.quantity,
  ],
  butterfly_spread: [
    SHARED.stockPrice,
    { key: "strike", label: "Lower Long Call", min: 300, max: 750, step: 0.5, format: "price", tooltip: "Strike of the lower long call (left wing). You buy 1 contract here." },
    { key: "strike2", label: "Middle Short Calls", min: 300, max: 750, step: 0.5, format: "price", tooltip: "Strike of the two short calls (body). You sell 2 contracts here. Max profit at this price." },
    { key: "premium", label: "Net Debit / share", min: 0.1, max: 20, step: 0.25, format: "premium", tooltip: "Net cost of the butterfly spread. This is your maximum loss." },
    SHARED.expiry, SHARED.quantity,
  ],
  custom: [
    SHARED.stockPrice,
    { key: "strike", label: "Strike Price", min: 300, max: 750, step: 0.5, format: "price", tooltip: "Strike price." },
    { key: "premium", label: "Premium", min: 0.5, max: 40, step: 0.5, format: "premium", tooltip: "Option premium." },
    SHARED.expiry, SHARED.quantity,
  ],
};

export const DEFAULT_INPUTS_BY_STRATEGY: Record<StrategyType, Partial<TradeInputs>> = {
  long_call:         { stockPrice: SPY_PRICE, strike: 560, premium: 4.5, expiry: 30, quantity: 1 },
  long_put:          { stockPrice: SPY_PRICE, strike: 550, premium: 5.2, expiry: 30, quantity: 1 },
  covered_call:      { stockPrice: SPY_PRICE, strike: 560, premium: 6.0, expiry: 30, quantity: 1 },
  protective_put:    { stockPrice: SPY_PRICE, strike: 540, premium: 8.0, expiry: 30, quantity: 1 },
  bull_call_spread:  { stockPrice: SPY_PRICE, strike: 555, strike2: 565, premium: 6.0, premium2: 2.5, expiry: 30, quantity: 1 },
  bear_put_spread:   { stockPrice: SPY_PRICE, strike: 545, strike2: 555, premium: 2.0, premium2: 6.5, expiry: 30, quantity: 1 },
  long_straddle:     { stockPrice: SPY_PRICE, strike: 555, premium: 5.5, premium2: 5.0, expiry: 30, quantity: 1 },
  long_strangle:     { stockPrice: SPY_PRICE, strike: 540, strike2: 570, premium: 3.0, premium2: 3.5, expiry: 30, quantity: 1 },
  iron_condor:       { stockPrice: SPY_PRICE, strike: 535, strike2: 575, strike3: 15, premium: 2.5, expiry: 30, quantity: 1 },
  butterfly_spread:  { stockPrice: SPY_PRICE, strike: 540, strike2: 555, premium: 1.5, expiry: 30, quantity: 1 },
  custom:            { stockPrice: SPY_PRICE, strike: 555, premium: 3.0, expiry: 30, quantity: 1 },
};
