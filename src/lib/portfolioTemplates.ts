// Portfolio template data

import { PortfolioOption } from '@/types/investing';

export const PORTFOLIO_TEMPLATES: Record<string, PortfolioOption> = {
  Conservative: {
    name: 'Conservative',
    description: 'Steady and safe - focus on protecting your money while it grows slowly',
    riskLevel: 'Low',
    allocations: [
      {
        symbol: 'BND',
        name: 'Bonds (Government & Corporate Loans)',
        assetClass: 'bond',
        weightPct: 60,
        rationale: 'Like lending money and earning reliable interest - very stable',
        expenseRatio: 0.03,
        dividendYield: 3.2
      },
      {
        symbol: 'VTI',
        name: 'US Stocks (Large Mix of Companies)',
        assetClass: 'equity',
        weightPct: 30,
        rationale: 'Owning pieces of thousands of US companies for growth',
        expenseRatio: 0.03,
        dividendYield: 1.5
      },
      {
        symbol: 'VXUS',
        name: 'International Stocks',
        assetClass: 'equity',
        weightPct: 5,
        rationale: 'Companies from around the world for extra safety',
        expenseRatio: 0.07,
        dividendYield: 2.8
      },
      {
        symbol: 'CASH',
        name: 'Cash Reserve',
        assetClass: 'cash',
        weightPct: 5,
        rationale: 'Money kept safe and ready when you need it',
        expenseRatio: 0,
        dividendYield: 4.5
      }
    ],
    expectedReturn: 5.2,
    volatility: 8.5,
    maxDrawdown: -12.3,
    timeHorizon: '1-5 years',
    bestFor: ['Keeping your money safe', 'Goals within 5 years', 'Peace of mind'],
    historicalReturns: {
      year1: 4.8,
      year3: 5.1,
      year5: 5.3,
      year10: 5.5
    }
  },
  
  Moderate: {
    name: 'Moderate',
    description: 'Balanced mix - solid growth with some ups and downs, but not too wild',
    riskLevel: 'Medium',
    allocations: [
      {
        symbol: 'VTI',
        name: 'US Stocks (Large Mix of Companies)',
        assetClass: 'equity',
        weightPct: 50,
        rationale: 'Half your money in growing US companies',
        expenseRatio: 0.03,
        dividendYield: 1.5
      },
      {
        symbol: 'VXUS',
        name: 'International Stocks',
        assetClass: 'equity',
        weightPct: 20,
        rationale: 'Spreading risk across different countries',
        expenseRatio: 0.07,
        dividendYield: 2.8
      },
      {
        symbol: 'BND',
        name: 'Bonds (Government & Corporate Loans)',
        assetClass: 'bond',
        weightPct: 25,
        rationale: 'Provides stability when stocks go down',
        expenseRatio: 0.03,
        dividendYield: 3.2
      },
      {
        symbol: 'CASH',
        name: 'Cash Reserve',
        assetClass: 'cash',
        weightPct: 5,
        rationale: 'Emergency fund built right in',
        expenseRatio: 0,
        dividendYield: 4.5
      }
    ],
    expectedReturn: 7.5,
    volatility: 12.8,
    maxDrawdown: -18.7,
    timeHorizon: '5-10 years',
    bestFor: ['Building for the future', 'Retirement in 10+ years', 'Balanced growth'],
    historicalReturns: {
      year1: 7.2,
      year3: 7.4,
      year5: 7.6,
      year10: 7.8
    }
  },
  
  Aggressive: {
    name: 'Aggressive',
    description: 'Maximum growth - bigger gains possible, but expect more ups and downs',
    riskLevel: 'High',
    allocations: [
      {
        symbol: 'VTI',
        name: 'US Stocks (Large Mix of Companies)',
        assetClass: 'equity',
        weightPct: 60,
        rationale: 'Most of your money in growing companies',
        expenseRatio: 0.03,
        dividendYield: 1.5
      },
      {
        symbol: 'VXUS',
        name: 'International Stocks',
        assetClass: 'equity',
        weightPct: 25,
        rationale: 'Global companies for extra growth potential',
        expenseRatio: 0.07,
        dividendYield: 2.8
      },
      {
        symbol: 'VGT',
        name: 'Tech Companies',
        assetClass: 'equity',
        weightPct: 10,
        rationale: 'Fast-growing tech sector for extra boost',
        expenseRatio: 0.10,
        dividendYield: 0.8
      },
      {
        symbol: 'CASH',
        name: 'Cash Reserve',
        assetClass: 'cash',
        weightPct: 5,
        rationale: 'Small safety cushion',
        expenseRatio: 0,
        dividendYield: 4.5
      }
    ],
    expectedReturn: 9.8,
    volatility: 16.2,
    maxDrawdown: -28.5,
    timeHorizon: '10+ years',
    bestFor: ['Long-term wealth building', 'Young investors', 'Can handle swings'],
    historicalReturns: {
      year1: 9.5,
      year3: 9.7,
      year5: 9.9,
      year10: 10.2
    }
  }
};

/**
 * Get portfolio options for a risk band
 */
export function getPortfolioOptions(riskBand: string): PortfolioOption[] {
  const recommended = PORTFOLIO_TEMPLATES[riskBand];
  
  // Return recommended plus alternatives
  const all = Object.values(PORTFOLIO_TEMPLATES);
  const alternatives = all.filter(p => p.name !== riskBand);
  
  return [recommended, ...alternatives];
}

/**
 * Get recommended portfolio for risk band
 */
export function getRecommendedPortfolio(riskBand: string): PortfolioOption {
  return PORTFOLIO_TEMPLATES[riskBand] || PORTFOLIO_TEMPLATES.Moderate;
}

