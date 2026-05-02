export type StrategyType = "long_call" | "long_put" | "covered_call" | "protective_put" | "custom";

export interface TradeInputs {
  stockPrice: number;
  strike: number;
  premium: number;
  expiry: number; // in days
  quantity: number;
}

export interface DataPoint {
  price: number;
  pl: number;
}

export interface TradeSummary {
  breakEven: number;
  maxProfit: number | "Unlimited";
  maxLoss: number;
}

export function calculatePayoff(strategy: StrategyType, inputs: TradeInputs): DataPoint[] {
  const points: DataPoint[] = [];
  const { stockPrice, strike, premium, quantity } = inputs;
  
  // Generate points from strike - 20% to strike + 20%
  const minPrice = stockPrice * 0.8;
  const maxPrice = stockPrice * 1.2;
  const step = (maxPrice - minPrice) / 50;

  for (let price = minPrice; price <= maxPrice; price += step) {
    let pl = 0;
    
    switch (strategy) {
      case "long_call":
        pl = (Math.max(price - strike, 0) - premium) * 100 * quantity;
        break;
      case "long_put":
        pl = (Math.max(strike - price, 0) - premium) * 100 * quantity;
        break;
      case "covered_call":
        pl = ((price - stockPrice) + premium - Math.max(price - strike, 0)) * 100 * quantity;
        break;
      case "protective_put":
        pl = ((price - stockPrice) - premium + Math.max(strike - price, 0)) * 100 * quantity;
        break;
      default:
        pl = 0;
    }
    
    points.push({ price, pl });
  }
  
  return points;
}

export function getTradeSummary(strategy: StrategyType, inputs: TradeInputs): TradeSummary {
  const { stockPrice, strike, premium, quantity } = inputs;
  const multiplier = 100 * quantity;

  switch (strategy) {
    case "long_call":
      return {
        breakEven: strike + premium,
        maxProfit: "Unlimited",
        maxLoss: premium * multiplier
      };
    case "long_put":
      return {
        breakEven: strike - premium,
        maxProfit: (strike - premium) * multiplier,
        maxLoss: premium * multiplier
      };
    case "covered_call":
      return {
        breakEven: stockPrice - premium,
        maxProfit: ((strike - stockPrice) + premium) * multiplier,
        maxLoss: (stockPrice - premium) * multiplier
      };
    case "protective_put":
      return {
        breakEven: stockPrice + premium,
        maxProfit: "Unlimited",
        maxLoss: ((stockPrice - strike) + premium) * multiplier
      };
    default:
      return { breakEven: 0, maxProfit: 0, maxLoss: 0 };
  }
}
