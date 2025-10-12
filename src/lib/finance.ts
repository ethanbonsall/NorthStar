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
    rationale: generateRationale(profile, baseInvestPct),
    computedAt: new Date().toISOString(),
  };
}

/**
 * Generate human-readable rationale for the suggestion
 */
function generateRationale(profile: Profile, investPct: number): string[] {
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
 * Get cost of living multiplier based on ZIP code (simplified for MVP)
 */
export function getCostOfLivingMultiplier(zipcode: string): number {
  // Simplified COL mapping for demo
  const highCostZips = ['94', '10', '02', '90', '11', '07', '06', '20', '22'];
  const prefix = zipcode.substring(0, 2);

  if (highCostZips.includes(prefix)) {
    return 1.3; // 30% higher cost of living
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

