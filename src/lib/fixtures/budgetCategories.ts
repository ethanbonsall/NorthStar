import { BudgetCategory } from '@/types';
import { getAllCategoriesSpending } from './mockTransactions';

export const DEFAULT_CATEGORIES: Omit<BudgetCategory, 'actualSpend' | 'budgetedAmount' | 'percentOfIncome' | 'transactionCount' | 'trend'>[] = [
  {
    id: 'cat_housing',
    name: 'Housing & Utilities',
    icon: 'home',
    color: '#3B82F6',
    isEssential: true,
  },
  {
    id: 'cat_transportation',
    name: 'Transportation',
    icon: 'car',
    color: '#F59E0B',
    isEssential: true,
  },
  {
    id: 'cat_food',
    name: 'Food & Dining',
    icon: 'utensils',
    color: '#10B981',
    isEssential: true,
  },
  {
    id: 'cat_lifestyle',
    name: 'Lifestyle & Entertainment',
    icon: 'tv',
    color: '#8B5CF6',
    isEssential: false,
  },
  {
    id: 'cat_savings',
    name: 'Savings & Investments',
    icon: 'piggy-bank',
    color: '#EC4899',
    isEssential: false,
  },
];

// Default budget allocation percentages
export const DEFAULT_BUDGET_ALLOCATIONS: Record<string, number> = {
  cat_housing: 35,        // Housing, utilities, insurance combined
  cat_transportation: 15,  // Car, gas, public transit
  cat_food: 20,           // Groceries, restaurants
  cat_lifestyle: 10,      // Entertainment, shopping, subscriptions, fitness
  cat_savings: 20,        // Savings, investments, emergency fund
};

/**
 * Generate budget data based on REAL TRANSACTIONS from mockTransactions.ts
 * All spending amounts come directly from transaction data, not randomized
 */
export function generateMockBudgetData(
  monthlyIncome: number,
  period: string,
  customBudgets?: Map<string, number>
): BudgetCategory[] {
  // Get actual spending from transactions
  const categorySpendingMap = getAllCategoriesSpending(period);
  
  return DEFAULT_CATEGORIES.map(cat => {
    // Get actual spending data from transactions
    const spendingData = categorySpendingMap.get(cat.id);
    const actualSpend = spendingData?.totalSpent || 0;
    const transactionCount = spendingData?.transactionCount || 0;
    
    // Use custom budget if provided, otherwise use default percentage
    let budgetedAmount: number;
    if (customBudgets && customBudgets.has(cat.id)) {
      budgetedAmount = customBudgets.get(cat.id)!;
    } else {
      const percentage = DEFAULT_BUDGET_ALLOCATIONS[cat.id] || 0;
      budgetedAmount = Math.round((monthlyIncome * percentage) / 100);
    }
    
    const percentOfIncome = Math.round((budgetedAmount / monthlyIncome) * 100 * 10) / 10;
    
    // Calculate trend based on comparison to previous period (mock for now)
    // In a real app, this would compare to previous month's transactions
    const trend = calculateTrend(actualSpend, budgetedAmount);

    return {
      ...cat,
      budgetedAmount,
      actualSpend,
      percentOfIncome,
      transactionCount,
      trend,
    };
  });
}

/**
 * Calculate spending trend (mock for now - would compare to previous period in real app)
 */
function calculateTrend(actualSpend: number, budgetedAmount: number): number {
  // Simple trend calculation: how much over/under budget
  const variance = ((actualSpend - budgetedAmount) / budgetedAmount) * 100;
  return Math.round(variance * 10) / 10;
}

