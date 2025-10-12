import { Transaction } from '@/types';

/**
 * Mock transaction data for the current month
 * All budget calculations will be derived from these transactions
 */
export const MOCK_TRANSACTIONS: Transaction[] = [
  // Housing & Utilities Transactions
  {
    id: 'txn_001',
    date: '2025-10-01',
    merchant: 'Property Management Co.',
    amount: 1500,
    category: 'cat_housing',
    categoryName: 'Housing & Utilities',
    type: 'expense',
    description: 'Monthly Rent',
    status: 'completed',
  },
  {
    id: 'txn_002',
    date: '2025-10-05',
    merchant: 'City Electric & Water',
    amount: 120,
    category: 'cat_housing',
    categoryName: 'Housing & Utilities',
    type: 'expense',
    description: 'Electricity Bill',
    status: 'completed',
  },
  {
    id: 'txn_003',
    date: '2025-10-05',
    merchant: 'City Electric & Water',
    amount: 65,
    category: 'cat_housing',
    categoryName: 'Housing & Utilities',
    type: 'expense',
    description: 'Water Bill',
    status: 'completed',
  },
  {
    id: 'txn_004',
    date: '2025-10-07',
    merchant: 'Internet Provider',
    amount: 79.99,
    category: 'cat_housing',
    categoryName: 'Housing & Utilities',
    type: 'expense',
    description: 'Internet Service',
    status: 'completed',
  },
  {
    id: 'txn_005',
    date: '2025-10-08',
    merchant: 'Home Insurance Co.',
    amount: 85,
    category: 'cat_housing',
    categoryName: 'Housing & Utilities',
    type: 'expense',
    description: 'Renters Insurance',
    status: 'completed',
  },
  {
    id: 'txn_006',
    date: '2025-10-09',
    merchant: 'Gas Company',
    amount: 45,
    category: 'cat_housing',
    categoryName: 'Housing & Utilities',
    type: 'expense',
    description: 'Gas Bill',
    status: 'completed',
  },
  {
    id: 'txn_007',
    date: '2025-10-10',
    merchant: 'Target',
    amount: 87.50,
    category: 'cat_housing',
    categoryName: 'Housing & Utilities',
    type: 'expense',
    description: 'Household Supplies',
    status: 'completed',
  },

  // Transportation Transactions
  {
    id: 'txn_020',
    date: '2025-10-02',
    merchant: 'Shell Gas Station',
    amount: 52,
    category: 'cat_transportation',
    categoryName: 'Transportation',
    type: 'expense',
    description: 'Gas',
    status: 'completed',
  },
  {
    id: 'txn_021',
    date: '2025-10-03',
    merchant: 'City Parking Garage',
    amount: 15,
    category: 'cat_transportation',
    categoryName: 'Transportation',
    type: 'expense',
    description: 'Parking',
    status: 'completed',
  },
  {
    id: 'txn_022',
    date: '2025-10-06',
    merchant: 'Chevron',
    amount: 48,
    category: 'cat_transportation',
    categoryName: 'Transportation',
    type: 'expense',
    description: 'Gas',
    status: 'completed',
  },
  {
    id: 'txn_023',
    date: '2025-10-08',
    merchant: 'Car Insurance Co.',
    amount: 125,
    category: 'cat_transportation',
    categoryName: 'Transportation',
    type: 'expense',
    description: 'Auto Insurance',
    status: 'completed',
  },
  {
    id: 'txn_024',
    date: '2025-10-09',
    merchant: 'Shell Gas Station',
    amount: 55,
    category: 'cat_transportation',
    categoryName: 'Transportation',
    type: 'expense',
    description: 'Gas',
    status: 'completed',
  },
  {
    id: 'txn_025',
    date: '2025-10-10',
    merchant: 'Quick Oil Change',
    amount: 45,
    category: 'cat_transportation',
    categoryName: 'Transportation',
    type: 'expense',
    description: 'Oil Change',
    status: 'completed',
  },
  {
    id: 'txn_026',
    date: '2025-10-11',
    merchant: 'Uber',
    amount: 22,
    category: 'cat_transportation',
    categoryName: 'Transportation',
    type: 'expense',
    description: 'Rideshare',
    status: 'completed',
  },
  {
    id: 'txn_027',
    date: '2025-10-12',
    merchant: 'City Parking Garage',
    amount: 18,
    category: 'cat_transportation',
    categoryName: 'Transportation',
    type: 'expense',
    description: 'Parking',
    status: 'completed',
  },

  // Food & Dining Transactions
  {
    id: 'txn_040',
    date: '2025-10-01',
    merchant: 'Whole Foods',
    amount: 125.50,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Groceries',
    status: 'completed',
  },
  {
    id: 'txn_041',
    date: '2025-10-02',
    merchant: 'Starbucks',
    amount: 6.75,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Coffee',
    status: 'completed',
  },
  {
    id: 'txn_042',
    date: '2025-10-02',
    merchant: 'Chipotle',
    amount: 12.50,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Lunch',
    status: 'completed',
  },
  {
    id: 'txn_043',
    date: '2025-10-03',
    merchant: 'Local Diner',
    amount: 18.75,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Breakfast',
    status: 'completed',
  },
  {
    id: 'txn_044',
    date: '2025-10-03',
    merchant: 'Pizza Palace',
    amount: 32,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Dinner',
    status: 'completed',
  },
  {
    id: 'txn_045',
    date: '2025-10-04',
    merchant: 'Trader Joes',
    amount: 87.25,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Groceries',
    status: 'completed',
  },
  {
    id: 'txn_046',
    date: '2025-10-04',
    merchant: 'Starbucks',
    amount: 5.50,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Coffee',
    status: 'completed',
  },
  {
    id: 'txn_047',
    date: '2025-10-05',
    merchant: 'Subway',
    amount: 9.99,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Lunch',
    status: 'completed',
  },
  {
    id: 'txn_048',
    date: '2025-10-05',
    merchant: 'Thai Restaurant',
    amount: 45,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Dinner',
    status: 'completed',
  },
  {
    id: 'txn_049',
    date: '2025-10-06',
    merchant: 'Coffee Shop',
    amount: 7.25,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Coffee & Pastry',
    status: 'completed',
  },
  {
    id: 'txn_050',
    date: '2025-10-06',
    merchant: 'Panda Express',
    amount: 11.50,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Lunch',
    status: 'completed',
  },
  {
    id: 'txn_051',
    date: '2025-10-07',
    merchant: 'Safeway',
    amount: 95.75,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Groceries',
    status: 'completed',
  },
  {
    id: 'txn_052',
    date: '2025-10-07',
    merchant: 'Burger Joint',
    amount: 15.99,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Lunch',
    status: 'completed',
  },
  {
    id: 'txn_053',
    date: '2025-10-08',
    merchant: 'Italian Bistro',
    amount: 68,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Dinner',
    status: 'completed',
  },
  {
    id: 'txn_054',
    date: '2025-10-08',
    merchant: 'Starbucks',
    amount: 6.25,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Coffee',
    status: 'completed',
  },
  {
    id: 'txn_055',
    date: '2025-10-09',
    merchant: 'Mexican Grill',
    amount: 28.50,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Lunch',
    status: 'completed',
  },
  {
    id: 'txn_056',
    date: '2025-10-09',
    merchant: 'Costco',
    amount: 156.80,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Bulk Groceries',
    status: 'completed',
  },
  {
    id: 'txn_057',
    date: '2025-10-10',
    merchant: 'Deli',
    amount: 13.75,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Sandwich',
    status: 'completed',
  },
  {
    id: 'txn_058',
    date: '2025-10-10',
    merchant: 'Steak House',
    amount: 92,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Dinner',
    status: 'completed',
  },
  {
    id: 'txn_059',
    date: '2025-10-11',
    merchant: 'Farmers Market',
    amount: 42.50,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Fresh Produce',
    status: 'completed',
  },
  {
    id: 'txn_060',
    date: '2025-10-11',
    merchant: 'Sushi Bar',
    amount: 55,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Dinner',
    status: 'completed',
  },
  {
    id: 'txn_061',
    date: '2025-10-12',
    merchant: 'Bakery',
    amount: 18.25,
    category: 'cat_food',
    categoryName: 'Food & Dining',
    type: 'expense',
    description: 'Bread & Pastries',
    status: 'completed',
  },

  // Lifestyle & Entertainment Transactions
  {
    id: 'txn_080',
    date: '2025-10-01',
    merchant: 'Netflix',
    amount: 15.99,
    category: 'cat_lifestyle',
    categoryName: 'Lifestyle & Entertainment',
    type: 'expense',
    description: 'Streaming Subscription',
    status: 'completed',
  },
  {
    id: 'txn_081',
    date: '2025-10-01',
    merchant: 'Spotify',
    amount: 10.99,
    category: 'cat_lifestyle',
    categoryName: 'Lifestyle & Entertainment',
    type: 'expense',
    description: 'Music Subscription',
    status: 'completed',
  },
  {
    id: 'txn_082',
    date: '2025-10-03',
    merchant: 'Planet Fitness',
    amount: 24.99,
    category: 'cat_lifestyle',
    categoryName: 'Lifestyle & Entertainment',
    type: 'expense',
    description: 'Gym Membership',
    status: 'completed',
  },
  {
    id: 'txn_083',
    date: '2025-10-04',
    merchant: 'Amazon',
    amount: 45.99,
    category: 'cat_lifestyle',
    categoryName: 'Lifestyle & Entertainment',
    type: 'expense',
    description: 'Books & Gadgets',
    status: 'completed',
  },
  {
    id: 'txn_084',
    date: '2025-10-05',
    merchant: 'Movie Theater',
    amount: 32,
    category: 'cat_lifestyle',
    categoryName: 'Lifestyle & Entertainment',
    type: 'expense',
    description: 'Movie Tickets',
    status: 'completed',
  },
  {
    id: 'txn_085',
    date: '2025-10-06',
    merchant: 'Amazon Prime',
    amount: 14.99,
    category: 'cat_lifestyle',
    categoryName: 'Lifestyle & Entertainment',
    type: 'expense',
    description: 'Prime Subscription',
    status: 'completed',
  },
  {
    id: 'txn_086',
    date: '2025-10-07',
    merchant: 'H&M',
    amount: 78.50,
    category: 'cat_lifestyle',
    categoryName: 'Lifestyle & Entertainment',
    type: 'expense',
    description: 'Clothing',
    status: 'completed',
  },
  {
    id: 'txn_087',
    date: '2025-10-08',
    merchant: 'Steam',
    amount: 29.99,
    category: 'cat_lifestyle',
    categoryName: 'Lifestyle & Entertainment',
    type: 'expense',
    description: 'Video Game',
    status: 'completed',
  },
  {
    id: 'txn_088',
    date: '2025-10-09',
    merchant: 'Concert Venue',
    amount: 125,
    category: 'cat_lifestyle',
    categoryName: 'Lifestyle & Entertainment',
    type: 'expense',
    description: 'Concert Tickets',
    status: 'completed',
  },
  {
    id: 'txn_089',
    date: '2025-10-10',
    merchant: 'Bookstore',
    amount: 35.75,
    category: 'cat_lifestyle',
    categoryName: 'Lifestyle & Entertainment',
    type: 'expense',
    description: 'Books',
    status: 'completed',
  },
  {
    id: 'txn_090',
    date: '2025-10-11',
    merchant: 'Nike Store',
    amount: 92,
    category: 'cat_lifestyle',
    categoryName: 'Lifestyle & Entertainment',
    type: 'expense',
    description: 'Athletic Wear',
    status: 'completed',
  },
  {
    id: 'txn_091',
    date: '2025-10-12',
    merchant: 'Hulu',
    amount: 12.99,
    category: 'cat_lifestyle',
    categoryName: 'Lifestyle & Entertainment',
    type: 'expense',
    description: 'Streaming Subscription',
    status: 'completed',
  },

  // Savings & Investments Transactions
  {
    id: 'txn_100',
    date: '2025-10-01',
    merchant: 'Savings Transfer',
    amount: 500,
    category: 'cat_savings',
    categoryName: 'Savings & Investments',
    type: 'expense',
    description: 'Emergency Fund Transfer',
    status: 'completed',
  },
  {
    id: 'txn_101',
    date: '2025-10-01',
    merchant: 'Investment Account',
    amount: 300,
    category: 'cat_savings',
    categoryName: 'Savings & Investments',
    type: 'expense',
    description: 'Index Fund Purchase',
    status: 'completed',
  },
  {
    id: 'txn_102',
    date: '2025-10-05',
    merchant: 'Retirement Account',
    amount: 250,
    category: 'cat_savings',
    categoryName: 'Savings & Investments',
    type: 'expense',
    description: '401k Contribution',
    status: 'completed',
  },
  {
    id: 'txn_103',
    date: '2025-10-10',
    merchant: 'High Yield Savings',
    amount: 50,
    category: 'cat_savings',
    categoryName: 'Savings & Investments',
    type: 'expense',
    description: 'Savings Transfer',
    status: 'completed',
  },

  // Income Transactions
  {
    id: 'txn_income_001',
    date: '2025-10-01',
    merchant: 'Employer Payroll',
    amount: 3000,
    category: 'income',
    categoryName: 'Income',
    type: 'income',
    description: 'Salary - First Half',
    status: 'completed',
  },
  {
    id: 'txn_income_002',
    date: '2025-10-15',
    merchant: 'Employer Payroll',
    amount: 3000,
    category: 'income',
    categoryName: 'Income',
    type: 'income',
    description: 'Salary - Second Half',
    status: 'completed',
  },
  {
    id: 'txn_income_003',
    date: '2025-10-05',
    merchant: 'Freelance Client',
    amount: 500,
    category: 'income',
    categoryName: 'Income',
    type: 'income',
    description: 'Consulting Project',
    status: 'completed',
  },
];

/**
 * Get transactions for a specific period (YYYY-MM)
 */
export function getTransactionsForPeriod(period: string): Transaction[] {
  const [year, month] = period.split('-');
  return MOCK_TRANSACTIONS.filter(txn => {
    const txnDate = new Date(txn.date);
    return txnDate.getFullYear() === parseInt(year) && 
           (txnDate.getMonth() + 1) === parseInt(month);
  });
}

/**
 * Get transactions by category for a specific period
 */
export function getTransactionsByCategory(
  period: string,
  categoryId: string
): Transaction[] {
  return getTransactionsForPeriod(period).filter(
    txn => txn.category === categoryId && txn.type === 'expense'
  );
}

/**
 * Calculate total income for a period
 */
export function calculateIncomeForPeriod(period: string): number {
  const incomeTransactions = getTransactionsForPeriod(period).filter(
    txn => txn.type === 'income'
  );
  return incomeTransactions.reduce((sum, txn) => sum + txn.amount, 0);
}

/**
 * Calculate actual spending by category for a period
 */
export function calculateCategorySpending(
  period: string,
  categoryId: string
): { totalSpent: number; transactionCount: number } {
  const transactions = getTransactionsByCategory(period, categoryId);
  return {
    totalSpent: transactions.reduce((sum, txn) => sum + txn.amount, 0),
    transactionCount: transactions.length,
  };
}

/**
 * Get all expense categories with spending data
 */
export function getAllCategoriesSpending(period: string): Map<string, {
  totalSpent: number;
  transactionCount: number;
  transactions: Transaction[];
}> {
  const expenseTransactions = getTransactionsForPeriod(period).filter(
    txn => txn.type === 'expense'
  );
  
  const categoryMap = new Map<string, {
    totalSpent: number;
    transactionCount: number;
    transactions: Transaction[];
  }>();
  
  expenseTransactions.forEach(txn => {
    const existing = categoryMap.get(txn.category) || {
      totalSpent: 0,
      transactionCount: 0,
      transactions: [],
    };
    
    categoryMap.set(txn.category, {
      totalSpent: existing.totalSpent + txn.amount,
      transactionCount: existing.transactionCount + 1,
      transactions: [...existing.transactions, txn],
    });
  });
  
  return categoryMap;
}

