import { Profile, FinanceSuggestion } from '@/types';

/**
 * Computes investment and budget suggestions based on user profile
 */
export function computeInvestmentSuggestion(profile: Profile): FinanceSuggestion {
  let baseInvestPct = 0;

  // Age-based baseline
  if (profile.age < 30) baseInvestPct = 30;
  else if (profile.age < 40) baseInvestPct = 25;
  else if (profile.age < 50) baseInvestPct = 20;
  else baseInvestPct = 15;

  // Adjust for income stability
  if (profile.incomeStability === 'low') baseInvestPct -= 5;
  if (profile.incomeStability === 'high') baseInvestPct += 5;

  // Adjust for dependents
  if (profile.dependents && profile.dependents > 0) {
    baseInvestPct -= Math.min(profile.dependents * 2, 10);
  }

  // Adjust for debt
  if (profile.hasDebt) baseInvestPct -= 5;

  // Adjust for cost of living based on ZIP code
  const colMultiplier = getCostOfLivingMultiplier(profile.zipcode);
  if (colMultiplier > 1.0) {
    // High cost of living areas require more budget for basic expenses
    // Reduce investment percentage by ~5% for every 0.2 increase in COL
    const colAdjustment = Math.round((colMultiplier - 1.0) * 12.5);
    baseInvestPct -= colAdjustment;
  } else if (colMultiplier < 1.0) {
    // Low cost of living areas have more disposable income
    // Increase investment percentage by 3% for 0.1 decrease in COL
    const colBonus = Math.round((1.0 - colMultiplier) * 30);
    baseInvestPct += colBonus;
  }

  // Clamp to reasonable range
  baseInvestPct = Math.max(10, Math.min(40, baseInvestPct));

  // Calculate amounts (round to nearest $10)
  const investAmount = Math.round((profile.monthlyIncome * baseInvestPct) / 100 / 10) * 10;
  const budgetAmount = profile.monthlyIncome - investAmount;

  return {
    suggestedInvestPct: baseInvestPct,
    suggestedBudgetPct: 100 - baseInvestPct,
    suggestedInvestAmount: investAmount,
    suggestedBudgetAmount: budgetAmount,
    rationale: generateRationale(profile, baseInvestPct, colMultiplier),
    computedAt: new Date().toISOString(),
  };
}

/**
 * Generate human-readable rationale for the suggestion
 */
function generateRationale(profile: Profile, investPct: number, colMultiplier: number): string[] {
  const rationale: string[] = [];

  // Age-based reasoning
  if (profile.age < 30) {
    rationale.push(`At ${profile.age}, you have strong earning potential ahead to recover from market volatility`);
  } else if (profile.age < 40) {
    rationale.push(`At ${profile.age}, you're in your prime earning years with time to grow investments`);
  } else if (profile.age < 50) {
    rationale.push(`At ${profile.age}, balancing growth with some stability is prudent`);
  } else {
    rationale.push(`At ${profile.age}, focusing more on capital preservation makes sense`);
  }

  // Cost of living reasoning
  if (colMultiplier >= 1.3) {
    rationale.push(`Your area has a very high cost of living, so we've adjusted to preserve more for essential expenses`);
  } else if (colMultiplier > 1.0) {
    rationale.push(`Your area's above-average cost of living has been factored into this recommendation`);
  } else if (colMultiplier < 1.0) {
    rationale.push(`Your area's lower cost of living allows for a higher investment allocation`);
  }

  // Income stability reasoning
  if (profile.incomeStability === 'high') {
    rationale.push('Your high income stability supports a higher investment rate');
  } else if (profile.incomeStability === 'low') {
    rationale.push('Variable income suggests keeping more in your budget for flexibility');
  }

  // Dependents reasoning
  if (profile.dependents && profile.dependents > 0) {
    rationale.push(`With ${profile.dependents} dependent(s), prioritizing liquid budget makes sense`);
  }

  // Debt reasoning
  if (profile.hasDebt) {
    rationale.push('Consider debt reduction alongside investing for optimal financial health');
  }

  // Final summary
  rationale.push(`We recommend investing ${investPct}% ($${Math.round((profile.monthlyIncome * investPct) / 100)}) monthly`);

  return rationale;
}

/**
 * Get cost of living multiplier based on ZIP code
 * Based on real cost of living data across major US regions
 */
export function getCostOfLivingMultiplier(zipcode: string): number {
  if (!zipcode || zipcode.length < 2) {
    return 1.0; // Default to average if invalid
  }

  const prefix = zipcode.substring(0, 2);

  // Very High Cost (1.4x) - Major expensive metros
  const veryHighCostZips = [
    '94', // San Francisco Bay Area
    '10', // Manhattan, NYC
    '11', // Brooklyn, Queens NYC
    '02', // Boston, MA
    '06', // Connecticut (suburbs of NYC)
    '07', // Northern NJ (NYC metro)
    '90', // Los Angeles, CA
    '93', // Southern CA (San Diego)
    '96', // Hawaii
    '97', // Oregon (Portland area)
    '98', // Seattle, WA
    '20', // Washington DC
    '22', // Northern VA (DC suburbs)
  ];

  // High Cost (1.2x) - Expensive urban areas
  const highCostZips = [
    '27', // North Carolina
    '21', // Maryland
    '08', // Southern NJ
    '19', // Pennsylvania (Philly area)
    '80', // Denver, CO
    '85', // Phoenix, AZ
    '89', // Nevada (Las Vegas)
    '91', // Southern CA suburbs
    '92', // San Diego area
    '95', // Northern CA
    '33', // Miami, FL
  ];

  // Low Cost (0.9x) - More affordable regions
  const lowCostZips = [
    '38', // Mississippi
    '39', // Mississippi
    '72', // Arkansas
    '73', // Texas (rural)
    '88', // New Mexico (rural)
    '64', // Kansas (rural)
    '65', // Missouri (rural)
    '68', // Nebraska
    '69', // Nebraska
    '57', // South Dakota
    '58', // North Dakota
    '83', // Idaho (rural)
    '25', // West Virginia
    '26', // West Virginia
  ];

  if (veryHighCostZips.includes(prefix)) {
    return 1.4; // 40% higher cost of living
  }

  if (highCostZips.includes(prefix)) {
    return 1.2; // 20% higher cost of living
  }

  if (lowCostZips.includes(prefix)) {
    return 0.9; // 10% lower cost of living
  }

  return 1.0; // Average cost of living
}

/**
 * Format currency for display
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
 * Format percentage for display
 */
export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

