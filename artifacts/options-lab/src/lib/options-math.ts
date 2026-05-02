export type StrategyType =
  | "long_call"
  | "long_put"
  | "covered_call"
  | "protective_put"
  | "bull_call_spread"
  | "bear_put_spread"
  | "long_straddle"
  | "long_strangle"
  | "iron_condor"
  | "butterfly_spread"
  | "custom";

export interface TradeInputs {
  stockPrice: number;
  /** Lower strike (or ATM strike for straddle) */
  strike: number;
  /** Upper strike — upper call for spreads/strangle, short call for iron condor */
  strike2?: number;
  /** Wing width for iron condor; or middle strike for butterfly */
  strike3?: number;
  /** Unused (reserved) */
  strike4?: number;
  /** Primary premium: net debit for spreads, call premium for straddle/strangle, credit for iron condor */
  premium: number;
  /** Secondary premium: received premium for spreads; put premium for straddle/strangle */
  premium2?: number;
  expiry: number;
  quantity: number;
}

export interface DataPoint {
  price: number;
  pl: number;
}

export interface TradeSummary {
  breakEven: number;
  breakEven2?: number;
  maxProfit: number | "Unlimited";
  maxLoss: number;
  netCost?: number;
  creditOrDebit?: "credit" | "debit";
}

function range(min: number, max: number, steps = 60): number[] {
  const out: number[] = [];
  const step = (max - min) / steps;
  for (let p = min; p <= max + step * 0.01; p += step) {
    out.push(Math.round(p * 100) / 100);
  }
  return out;
}

export function calculatePayoff(strategy: StrategyType, inputs: TradeInputs): DataPoint[] {
  const { stockPrice, strike, premium, quantity } = inputs;
  const strike2 = inputs.strike2 ?? strike + 10;
  const strike3 = inputs.strike3 ?? 10;
  const premium2 = inputs.premium2 ?? 0;
  const mult = 100 * quantity;

  const center = stockPrice;
  const spread = Math.max(center * 0.25, 80);
  const prices = range(center - spread, center + spread);

  return prices.map((price) => {
    let pl = 0;

    switch (strategy) {
      case "long_call":
        pl = (Math.max(price - strike, 0) - premium) * mult;
        break;

      case "long_put":
        pl = (Math.max(strike - price, 0) - premium) * mult;
        break;

      case "covered_call":
        pl = ((price - stockPrice) + premium - Math.max(price - strike, 0)) * mult;
        break;

      case "protective_put":
        pl = ((price - stockPrice) - premium + Math.max(strike - price, 0)) * mult;
        break;

      case "bull_call_spread": {
        const netDebit = premium - premium2;
        pl = (Math.max(price - strike, 0) - Math.max(price - strike2, 0) - netDebit) * mult;
        break;
      }

      case "bear_put_spread": {
        const netDebit = premium2 - premium;
        pl = (Math.max(strike2 - price, 0) - Math.max(strike - price, 0) - netDebit) * mult;
        break;
      }

      case "long_straddle": {
        const totalPrem = premium + premium2;
        pl = (Math.max(price - strike, 0) + Math.max(strike - price, 0) - totalPrem) * mult;
        break;
      }

      case "long_strangle": {
        const totalPrem = premium + premium2;
        pl = (Math.max(price - strike2, 0) + Math.max(strike - price, 0) - totalPrem) * mult;
        break;
      }

      case "iron_condor": {
        const wing = strike3;
        const longPut = strike - wing;
        const longCall = strike2 + wing;
        const netCredit = premium;
        pl = (
          netCredit
          + Math.max(longPut - price, 0)
          - Math.max(strike - price, 0)
          - Math.max(price - strike2, 0)
          + Math.max(price - longCall, 0)
        ) * mult;
        break;
      }

      case "butterfly_spread": {
        const upperStrike = 2 * strike2 - strike;
        const netDebit = premium;
        pl = (
          Math.max(price - strike, 0)
          - 2 * Math.max(price - strike2, 0)
          + Math.max(price - upperStrike, 0)
          - netDebit
        ) * mult;
        break;
      }

      default:
        pl = 0;
    }

    return { price, pl: Math.round(pl * 100) / 100 };
  });
}

export function getTradeSummary(strategy: StrategyType, inputs: TradeInputs): TradeSummary {
  const { stockPrice, strike, premium, quantity } = inputs;
  const strike2 = inputs.strike2 ?? strike + 10;
  const strike3 = inputs.strike3 ?? 10;
  const premium2 = inputs.premium2 ?? 0;
  const mult = 100 * quantity;

  switch (strategy) {
    case "long_call":
      return {
        breakEven: strike + premium,
        maxProfit: "Unlimited",
        maxLoss: premium * mult,
        netCost: premium * mult,
        creditOrDebit: "debit",
      };

    case "long_put":
      return {
        breakEven: strike - premium,
        maxProfit: (strike - premium) * mult,
        maxLoss: premium * mult,
        netCost: premium * mult,
        creditOrDebit: "debit",
      };

    case "covered_call":
      return {
        breakEven: stockPrice - premium,
        maxProfit: ((strike - stockPrice) + premium) * mult,
        maxLoss: (stockPrice - premium) * mult,
        netCost: -premium * mult,
        creditOrDebit: "credit",
      };

    case "protective_put":
      return {
        breakEven: stockPrice + premium,
        maxProfit: "Unlimited",
        maxLoss: ((stockPrice - strike) + premium) * mult,
        netCost: premium * mult,
        creditOrDebit: "debit",
      };

    case "bull_call_spread": {
      const netDebit = premium - premium2;
      return {
        breakEven: strike + netDebit,
        maxProfit: (strike2 - strike - netDebit) * mult,
        maxLoss: netDebit * mult,
        netCost: netDebit * mult,
        creditOrDebit: "debit",
      };
    }

    case "bear_put_spread": {
      const netDebit = premium2 - premium;
      return {
        breakEven: strike2 - netDebit,
        maxProfit: (strike2 - strike - netDebit) * mult,
        maxLoss: netDebit * mult,
        netCost: netDebit * mult,
        creditOrDebit: "debit",
      };
    }

    case "long_straddle": {
      const totalPrem = premium + premium2;
      return {
        breakEven: strike + totalPrem,
        breakEven2: strike - totalPrem,
        maxProfit: "Unlimited",
        maxLoss: totalPrem * mult,
        netCost: totalPrem * mult,
        creditOrDebit: "debit",
      };
    }

    case "long_strangle": {
      const totalPrem = premium + premium2;
      return {
        breakEven: strike2 + totalPrem,
        breakEven2: strike - totalPrem,
        maxProfit: "Unlimited",
        maxLoss: totalPrem * mult,
        netCost: totalPrem * mult,
        creditOrDebit: "debit",
      };
    }

    case "iron_condor": {
      const wing = strike3;
      const netCredit = premium;
      return {
        breakEven: strike2 + netCredit,
        breakEven2: strike - netCredit,
        maxProfit: netCredit * mult,
        maxLoss: (wing - netCredit) * mult,
        netCost: -netCredit * mult,
        creditOrDebit: "credit",
      };
    }

    case "butterfly_spread": {
      const upperStrike = 2 * strike2 - strike;
      const netDebit = premium;
      return {
        breakEven: upperStrike - netDebit,
        breakEven2: strike + netDebit,
        maxProfit: (strike2 - strike - netDebit) * mult,
        maxLoss: netDebit * mult,
        netCost: netDebit * mult,
        creditOrDebit: "debit",
      };
    }

    default:
      return { breakEven: 0, maxProfit: 0, maxLoss: 0 };
  }
}
