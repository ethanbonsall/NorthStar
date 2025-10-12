/**
 * Budget Configuration Data Model
 * 
 * This file stores the persistent budget configuration for users,
 * including monthly income and budget allocations for each category.
 * 
 * Similar to mockTransactions.ts, this serves as the single source of truth
 * for budget data that can be modified and persisted.
 */

export interface BudgetAllocation {
  categoryId: string;
  categoryName: string;
  budgetedAmount: number;
  lastModified: string; // ISO timestamp
}

export interface BudgetConfiguration {
  id: string;
  userId: string; // Session key
  monthlyIncome: number;
  allocations: BudgetAllocation[];
  period: string; // YYYY-MM
  createdAt: string;
  lastUpdated: string;
}

/**
 * Default budget configuration
 * This is the starting point for new users or sessions
 */
export const DEFAULT_MONTHLY_INCOME = 6500;

export const DEFAULT_BUDGET_ALLOCATIONS: BudgetAllocation[] = [
  {
    categoryId: 'cat_housing',
    categoryName: 'Housing & Utilities',
    budgetedAmount: 2275, // 35% of $6,500
    lastModified: new Date().toISOString(),
  },
  {
    categoryId: 'cat_transportation',
    categoryName: 'Transportation',
    budgetedAmount: 975, // 15% of $6,500
    lastModified: new Date().toISOString(),
  },
  {
    categoryId: 'cat_food',
    categoryName: 'Food & Dining',
    budgetedAmount: 1300, // 20% of $6,500
    lastModified: new Date().toISOString(),
  },
  {
    categoryId: 'cat_lifestyle',
    categoryName: 'Lifestyle & Entertainment',
    budgetedAmount: 650, // 10% of $6,500
    lastModified: new Date().toISOString(),
  },
  {
    categoryId: 'cat_savings',
    categoryName: 'Savings & Investments',
    budgetedAmount: 1300, // 20% of $6,500
    lastModified: new Date().toISOString(),
  },
];

/**
 * In-memory storage for budget configurations
 * In a real app, this would be a database
 */
const budgetConfigurations = new Map<string, BudgetConfiguration>();

/**
 * Get budget configuration for a user/session
 * Creates default if none exists
 */
export function getBudgetConfiguration(
  sessionKey: string,
  period?: string
): BudgetConfiguration {
  const configPeriod = period || new Date().toISOString().slice(0, 7);
  const configKey = `${sessionKey}:${configPeriod}`;
  
  if (!budgetConfigurations.has(configKey)) {
    // Create default configuration
    const config: BudgetConfiguration = {
      id: `budget_${crypto.randomUUID()}`,
      userId: sessionKey,
      monthlyIncome: DEFAULT_MONTHLY_INCOME,
      allocations: JSON.parse(JSON.stringify(DEFAULT_BUDGET_ALLOCATIONS)), // Deep clone
      period: configPeriod,
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    };
    
    budgetConfigurations.set(configKey, config);
  }
  
  return budgetConfigurations.get(configKey)!;
}

/**
 * Update monthly income in budget configuration
 */
export function updateMonthlyIncome(
  sessionKey: string,
  newIncome: number,
  period?: string
): BudgetConfiguration {
  const config = getBudgetConfiguration(sessionKey, period);
  
  config.monthlyIncome = newIncome;
  config.lastUpdated = new Date().toISOString();
  
  const configKey = `${sessionKey}:${config.period}`;
  budgetConfigurations.set(configKey, config);
  
  return config;
}

/**
 * Update budget allocation for a specific category
 */
export function updateCategoryAllocation(
  sessionKey: string,
  categoryId: string,
  newAmount: number,
  period?: string
): BudgetConfiguration {
  const config = getBudgetConfiguration(sessionKey, period);
  
  const allocation = config.allocations.find(a => a.categoryId === categoryId);
  
  if (allocation) {
    allocation.budgetedAmount = newAmount;
    allocation.lastModified = new Date().toISOString();
  } else {
    // Category doesn't exist, add it
    config.allocations.push({
      categoryId,
      categoryName: categoryId.replace('cat_', '').replace(/_/g, ' '),
      budgetedAmount: newAmount,
      lastModified: new Date().toISOString(),
    });
  }
  
  config.lastUpdated = new Date().toISOString();
  
  const configKey = `${sessionKey}:${config.period}`;
  budgetConfigurations.set(configKey, config);
  
  return config;
}

/**
 * Update multiple category allocations at once
 * Useful for AI optimization or bulk updates
 */
export function updateMultipleAllocations(
  sessionKey: string,
  updates: Array<{ categoryId: string; newAmount: number }>,
  period?: string
): BudgetConfiguration {
  const config = getBudgetConfiguration(sessionKey, period);
  
  updates.forEach(update => {
    const allocation = config.allocations.find(a => a.categoryId === update.categoryId);
    
    if (allocation) {
      allocation.budgetedAmount = update.newAmount;
      allocation.lastModified = new Date().toISOString();
    }
  });
  
  config.lastUpdated = new Date().toISOString();
  
  const configKey = `${sessionKey}:${config.period}`;
  budgetConfigurations.set(configKey, config);
  
  return config;
}

/**
 * Get all budget configurations (for admin/debugging)
 */
export function getAllBudgetConfigurations(): BudgetConfiguration[] {
  return Array.from(budgetConfigurations.values());
}

/**
 * Reset budget configuration to defaults
 */
export function resetBudgetConfiguration(
  sessionKey: string,
  period?: string
): BudgetConfiguration {
  const configPeriod = period || new Date().toISOString().slice(0, 7);
  const configKey = `${sessionKey}:${configPeriod}`;
  
  const config: BudgetConfiguration = {
    id: `budget_${crypto.randomUUID()}`,
    userId: sessionKey,
    monthlyIncome: DEFAULT_MONTHLY_INCOME,
    allocations: JSON.parse(JSON.stringify(DEFAULT_BUDGET_ALLOCATIONS)), // Deep clone
    period: configPeriod,
    createdAt: new Date().toISOString(),
    lastUpdated: new Date().toISOString(),
  };
  
  budgetConfigurations.set(configKey, config);
  
  return config;
}

/**
 * Export budget configuration as JSON (for backup/export)
 */
export function exportBudgetConfiguration(
  sessionKey: string,
  period?: string
): string {
  const config = getBudgetConfiguration(sessionKey, period);
  return JSON.stringify(config, null, 2);
}

/**
 * Import budget configuration from JSON (for restore/import)
 */
export function importBudgetConfiguration(
  sessionKey: string,
  jsonData: string,
  period?: string
): BudgetConfiguration {
  try {
    const imported = JSON.parse(jsonData) as BudgetConfiguration;
    const configPeriod = period || imported.period || new Date().toISOString().slice(0, 7);
    const configKey = `${sessionKey}:${configPeriod}`;
    
    // Update metadata
    imported.userId = sessionKey;
    imported.period = configPeriod;
    imported.lastUpdated = new Date().toISOString();
    
    budgetConfigurations.set(configKey, imported);
    
    return imported;
  } catch (error) {
    throw new Error('Invalid budget configuration JSON');
  }
}

