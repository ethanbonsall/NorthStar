// Investment calculation utilities

import { RiskAnswer, RiskBand, RiskQuestion, PortfolioAllocation } from '@/types/investing';

export const RISK_QUESTIONS: RiskQuestion[] = [
  {
    id: 'q1',
    text: 'What is your primary investment timeline?',
    type: 'choice',
    options: [
      { value: 1, label: 'Less than 3 years' },
      { value: 2, label: '3-5 years' },
      { value: 3, label: '5-10 years' },
      { value: 4, label: '10-20 years' },
      { value: 5, label: 'More than 20 years' }
    ],
    weight: 0.25,
    explanation: 'Longer timelines allow for more aggressive growth strategies.',
    category: 'timeline'
  },
  {
    id: 'q2',
    text: 'How would you react if your portfolio dropped 20% in value?',
    type: 'choice',
    options: [
      { value: 1, label: 'Sell everything immediately' },
      { value: 2, label: 'Sell some investments' },
      { value: 3, label: 'Hold steady' },
      { value: 4, label: 'Buy more at lower prices' },
      { value: 5, label: 'Significantly increase investments' }
    ],
    weight: 0.30,
    explanation: 'Your emotional response to losses indicates risk tolerance.',
    category: 'tolerance'
  },
  {
    id: 'q3',
    text: 'What percentage of your monthly income can you invest?',
    type: 'choice',
    options: [
      { value: 1, label: 'Less than 5%' },
      { value: 2, label: '5-10%' },
      { value: 3, label: '10-20%' },
      { value: 4, label: '20-30%' },
      { value: 5, label: 'More than 30%' }
    ],
    weight: 0.15,
    explanation: 'Higher contribution capacity allows for diversified risk strategies.',
    category: 'capacity'
  },
  {
    id: 'q4',
    text: 'How would you describe your investment knowledge?',
    type: 'choice',
    options: [
      { value: 1, label: 'Beginner - Very limited' },
      { value: 2, label: 'Basic - Some understanding' },
      { value: 3, label: 'Intermediate - Good understanding' },
      { value: 4, label: 'Advanced - Strong knowledge' },
      { value: 5, label: 'Expert - Professional level' }
    ],
    weight: 0.10,
    explanation: 'Experience level affects comfort with complex strategies.',
    category: 'knowledge'
  },
  {
    id: 'q5',
    text: 'What is your primary investment goal?',
    type: 'choice',
    options: [
      { value: 1, label: 'Capital preservation' },
      { value: 2, label: 'Stable income generation' },
      { value: 3, label: 'Balanced growth and income' },
      { value: 4, label: 'Long-term growth' },
      { value: 5, label: 'Maximum growth potential' }
    ],
    weight: 0.20,
    explanation: 'Your goals determine appropriate risk levels.',
    category: 'goals'
  }
];

/**
 * Compute risk score from questionnaire answers
 * Returns a score between 0-100
 */
export function computeRiskScore(answers: RiskAnswer[]): number {
  const weightedSum = answers.reduce((sum, answer, index) => {
    const question = RISK_QUESTIONS[index];
    return sum + (answer.value * question.weight);
  }, 0);
  
  // Normalize to 0-100 scale (max value per question is 5)
  const maxPossible = RISK_QUESTIONS.reduce((sum, q) => sum + (5 * q.weight), 0);
  return Math.round((weightedSum / maxPossible) * 100);
}

/**
 * Map risk score to risk band
 */
export function getRiskBand(score: number): RiskBand {
  if (score <= 35) return 'Conservative';
  if (score <= 70) return 'Moderate';
  return 'Aggressive';
}

/**
 * Validate portfolio allocations
 */
export function validateAllocation(allocations: PortfolioAllocation[]): {
  valid: boolean;
  error?: string;
} {
  const total = allocations.reduce((sum, a) => sum + a.weightPct, 0);
  
  if (Math.abs(total - 100) > 0.01) {
    return {
      valid: false,
      error: 'Allocations must sum to exactly 100%'
    };
  }
  
  for (const alloc of allocations) {
    if (alloc.weightPct < 0 || alloc.weightPct > 100) {
      return {
        valid: false,
        error: `${alloc.symbol} allocation must be between 0% and 100%`
      };
    }
  }
  
  return { valid: true };
}

/**
 * Calculate expected return for a portfolio
 * Based on asset class historical returns
 */
export function calculateExpectedReturn(allocations: PortfolioAllocation[]): number {
  const assetReturns: Record<string, number> = {
    equity: 10.0,  // Historical stock market return
    bond: 5.0,     // Historical bond return
    cash: 2.0,     // Money market/cash return
    alternative: 8.0  // Alternative investments
  };

  const weightedReturn = allocations.reduce((sum, alloc) => {
    const expectedReturn = assetReturns[alloc.assetClass] || 0;
    return sum + (alloc.weightPct / 100) * expectedReturn;
  }, 0);

  return Math.round(weightedReturn * 10) / 10; // Round to 1 decimal
}

/**
 * Calculate portfolio volatility (simplified)
 */
export function calculateVolatility(allocations: PortfolioAllocation[]): number {
  const assetVolatility: Record<string, number> = {
    equity: 18.0,
    bond: 6.0,
    cash: 1.0,
    alternative: 15.0
  };

  const weightedVolatility = allocations.reduce((sum, alloc) => {
    const volatility = assetVolatility[alloc.assetClass] || 0;
    return sum + (alloc.weightPct / 100) * volatility;
  }, 0);

  return Math.round(weightedVolatility * 10) / 10;
}

/**
 * Calculate maximum drawdown (simplified)
 */
export function calculateMaxDrawdown(allocations: PortfolioAllocation[]): number {
  const assetDrawdown: Record<string, number> = {
    equity: -35.0,
    bond: -10.0,
    cash: 0,
    alternative: -25.0
  };

  const weightedDrawdown = allocations.reduce((sum, alloc) => {
    const drawdown = assetDrawdown[alloc.assetClass] || 0;
    return sum + (alloc.weightPct / 100) * drawdown;
  }, 0);

  return Math.round(weightedDrawdown * 10) / 10;
}

/**
 * Project portfolio growth over time
 */
export function projectGrowth(
  monthlyContribution: number,
  annualReturn: number,
  years: number
): {
  finalValue: number;
  totalContributions: number;
  totalGains: number;
} {
  const monthlyRate = annualReturn / 100 / 12;
  const months = years * 12;
  
  // Future value of series formula
  let futureValue = 0;
  if (monthlyRate === 0) {
    futureValue = monthlyContribution * months;
  } else {
    futureValue = monthlyContribution * 
      ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
  }
  
  const totalContributions = monthlyContribution * months;
  const totalGains = futureValue - totalContributions;
  
  return {
    finalValue: Math.round(futureValue),
    totalContributions: Math.round(totalContributions),
    totalGains: Math.round(totalGains)
  };
}

/**
 * Generate rationale for risk score
 */
export function generateRiskRationale(
  score: number,
  band: RiskBand,
  answers: RiskAnswer[]
): string[] {
  const rationale: string[] = [];
  
  // Timeline-based rationale
  const timelineAnswer = answers[0];
  if (timelineAnswer.value >= 4) {
    rationale.push('Your long investment timeline supports growth-oriented strategies');
  } else if (timelineAnswer.value <= 2) {
    rationale.push('Your shorter timeline calls for more conservative allocations');
  }
  
  // Risk tolerance rationale
  const toleranceAnswer = answers[1];
  if (toleranceAnswer.value >= 4) {
    rationale.push('Your comfort with volatility allows for higher equity exposure');
  } else if (toleranceAnswer.value <= 2) {
    rationale.push('Your preference for stability suggests lower equity exposure');
  }
  
  // Capacity rationale
  const capacityAnswer = answers[2];
  if (capacityAnswer.value >= 4) {
    rationale.push('Your strong contribution capacity enables diversified investments');
  }
  
  return rationale;
}

/**
 * Get asset class color for charts
 */
export function getAssetClassColor(assetClass: string): string {
  const colors: Record<string, string> = {
    equity: '#10b981',    // Green - for growth/stocks
    bond: '#3b82f6',      // Blue - for stable/bonds
    cash: '#eab308',      // Yellow/Gold - for cash/liquidity
    alternative: '#a855f7' // Purple - for alternative investments
  };
  return colors[assetClass] || '#6B7280';
}

/**
 * Get risk level color
 */
export function getRiskLevelColor(level: string): string {
  const colors: Record<string, string> = {
    Low: '#10B981',      // Green
    Medium: '#F59E0B',   // Amber
    High: '#EF4444'      // Red
  };
  return colors[level] || '#6B7280';
}

/**
 * Format currency
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format percentage
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}%`;
}

