import { BudgetState, BudgetCategory, UpcomingEvent } from '@/types';
import { generateMockBudgetData } from '../fixtures/budgetCategories';
import { generateMockUpcomingEvents } from '../fixtures/upcomingEvents';
import { calculateIncomeForPeriod } from '../fixtures/mockTransactions';
import {
  getBudgetConfiguration,
  updateMonthlyIncome as updateConfigIncome,
  updateCategoryAllocation,
  updateMultipleAllocations,
} from '../fixtures/budgetConfiguration';
import { mockStore } from '../mockStore';

// In-memory store for budget data (session-based)
const budgetStore = new Map<string, BudgetState>();
const eventsStore = new Map<string, UpcomingEvent[]>();

/**
 * Get budget data for a session - all spending is calculated from REAL TRANSACTIONS
 * Budget allocations come from the persistent budget configuration data model
 */
export function getBudgetData(sessionKey: string, monthlyIncome?: number): BudgetState {
  const period = new Date().toISOString().slice(0, 7); // YYYY-MM
  
  // Get budget configuration from data model
  let budgetConfig = getBudgetConfiguration(sessionKey, period);
  
  // If profile exists with suggestion, use the suggestedBudgetAmount as the budget
  const session = mockStore.getSession(sessionKey);
  if (session.profile && session.suggestion) {
    const profileBudgetAmount = session.suggestion.suggestedBudgetAmount;
    if (profileBudgetAmount && profileBudgetAmount !== budgetConfig.monthlyIncome) {
      budgetConfig = updateConfigIncome(sessionKey, profileBudgetAmount, period);
    }
  }
  
  // If monthly income is provided (e.g., from manual update), update it
  if (monthlyIncome && monthlyIncome !== budgetConfig.monthlyIncome) {
    budgetConfig = updateConfigIncome(sessionKey, monthlyIncome, period);
  }
  
  // Convert allocations to a map for easy lookup
  const customBudgets = new Map<string, number>();
  budgetConfig.allocations.forEach(allocation => {
    customBudgets.set(allocation.categoryId, allocation.budgetedAmount);
  });
  
  // Generate budget data from actual transactions + stored budget allocations
  const categories = generateMockBudgetData(
    budgetConfig.monthlyIncome,
    period,
    customBudgets
  );
  
  const totalSpent = categories.reduce((sum, cat) => sum + cat.actualSpend, 0);
  const totalBudgeted = categories.reduce((sum, cat) => sum + cat.budgetedAmount, 0);
  
  const budgetState: BudgetState = {
    monthlyIncome: budgetConfig.monthlyIncome,
    categories,
    totalSpent,
    totalBudgeted,
    remainingBudget: totalBudgeted - totalSpent,
    period,
    lastUpdated: budgetConfig.lastUpdated,
  };
  
  budgetStore.set(sessionKey, budgetState);
  return budgetState;
}

/**
 * Update income - updates the budget configuration data model
 * Recalculates all budget allocations proportionally
 * Actual spending still comes from transactions
 */
export function updateIncome(sessionKey: string, newIncome: number): BudgetState {
  const currentBudget = getBudgetData(sessionKey);
  const period = currentBudget.period;
  
  // Calculate income ratio to proportionally adjust all budgets
  const incomeRatio = newIncome / currentBudget.monthlyIncome;
  
  // Get current budget configuration
  const budgetConfig = getBudgetConfiguration(sessionKey, period);
  
  // Prepare updates for all categories
  const updates = budgetConfig.allocations.map(allocation => ({
    categoryId: allocation.categoryId,
    newAmount: Math.round(allocation.budgetedAmount * incomeRatio),
  }));
  
  // Update configuration: income + all allocations
  updateConfigIncome(sessionKey, newIncome, period);
  updateMultipleAllocations(sessionKey, updates, period);
  
  // Regenerate budget state with new data
  return getBudgetData(sessionKey);
}

/**
 * Update a specific category's budget using zero-sum budgeting
 * Total budgeted stays constant - adjusting one category redistributes from others
 * Updates the budget configuration data model
 * Actual spending still comes from transactions
 */
export function updateCategoryBudget(
  sessionKey: string,
  categoryId: string,
  newAmount: number
): BudgetState {
  const currentBudget = getBudgetData(sessionKey);
  const period = currentBudget.period;
  
  // Get current amount for this category
  const currentCategory = currentBudget.categories.find(cat => cat.id === categoryId);
  if (!currentCategory) {
    throw new Error('Category not found');
  }
  
  const oldAmount = currentCategory.budgetedAmount;
  const difference = newAmount - oldAmount;
  
  // Update the specific category in the data model
  updateCategoryAllocation(sessionKey, categoryId, newAmount, period);
  
  // ZERO-SUM BUDGETING: Redistribute the difference across other categories
  if (difference !== 0) {
    const otherCategories = currentBudget.categories.filter(cat => cat.id !== categoryId);
    const totalOtherBudgets = otherCategories.reduce((sum, cat) => sum + cat.budgetedAmount, 0);
    
    if (totalOtherBudgets > 0) {
      // Calculate proportional adjustments for other categories
      const updates = otherCategories.map(cat => {
        const proportion = cat.budgetedAmount / totalOtherBudgets;
        const adjustment = Math.round(difference * proportion);
        const newCategoryAmount = Math.max(0, cat.budgetedAmount - adjustment);
        
        return {
          categoryId: cat.id,
          newAmount: newCategoryAmount,
        };
      });
      
      // Update all other categories in the data model
      updateMultipleAllocations(sessionKey, updates, period);
    }
  }
  
  // Regenerate budget state with new data
  return getBudgetData(sessionKey);
}

/**
 * Apply AI-optimized budget allocations
 * Updates the budget configuration data model
 * Actual spending still comes from transactions
 */
export function applyOptimizedBudget(
  sessionKey: string,
  optimizedCategories: Array<{ categoryId: string; newAmount: number }>
): BudgetState {
  const currentBudget = getBudgetData(sessionKey);
  const period = currentBudget.period;
  
  // Update all optimized categories in the data model
  updateMultipleAllocations(sessionKey, optimizedCategories, period);
  
  // Regenerate budget state with new data
  return getBudgetData(sessionKey);
}

/**
 * Get upcoming events
 */
export function getUpcomingEvents(sessionKey: string): UpcomingEvent[] {
  if (!eventsStore.has(sessionKey)) {
    eventsStore.set(sessionKey, generateMockUpcomingEvents());
  }
  return eventsStore.get(sessionKey)!;
}
