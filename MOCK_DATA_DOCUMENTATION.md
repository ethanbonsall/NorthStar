# Mock Transaction Data Documentation

## Overview

The budgeting page now uses a **transaction-based data system** where all spending numbers are calculated from actual mock transactions, not randomly generated. This ensures consistency and allows for realistic budget tracking.

## Architecture

### Data Flow

```
Mock Transactions (mockTransactions.ts)
    ↓
Transaction Calculations (budgetCategories.ts)
    ↓
Budget Store (budgetStore.ts)
    ↓
Budgeting Page Components
```

### Key Files

1. **`src/lib/fixtures/mockTransactions.ts`**
   - Contains all mock transactions
   - 100+ realistic transaction entries
   - Includes both income and expense transactions
   - Organized by category

2. **`src/lib/fixtures/budgetCategories.ts`**
   - Calculates budget metrics from transactions
   - Computes actual spending by category
   - Counts transactions per category
   - Calculates trends

3. **`src/lib/store/budgetStore.ts`**
   - Manages budget state
   - Uses transaction-based calculations
   - Handles budget updates and customization

4. **`src/types/index.ts`**
   - Defines Transaction interface
   - Includes all necessary type definitions

## Mock Transaction Data

### Transaction Categories

The mock data includes transactions across 5 categories:

1. **Housing & Utilities** (`cat_housing`)
   - Rent, utilities, internet, insurance
   - ~7 transactions totaling $1,982.49

2. **Transportation** (`cat_transportation`)
   - Gas, parking, insurance, maintenance, rideshare
   - ~8 transactions totaling $380

3. **Food & Dining** (`cat_food`)
   - Groceries, restaurants, coffee shops
   - ~22 transactions totaling $1,058.04

4. **Lifestyle & Entertainment** (`cat_lifestyle`)
   - Subscriptions, shopping, fitness, entertainment
   - ~12 transactions totaling $519.21

5. **Savings & Investments** (`cat_savings`)
   - Savings transfers, investments, retirement
   - ~4 transactions totaling $1,100

### Income Transactions

- Two bi-weekly salary payments: $3,000 each
- One freelance payment: $500
- **Total Income: $6,500**

## How It Works

### 1. Actual Spending Calculation

When the budgeting page loads, it:

```typescript
// Get all transactions for the current period
const transactions = getTransactionsForPeriod('2025-10');

// Calculate spending by category
const categorySpending = getAllCategoriesSpending('2025-10');

// Each category shows:
// - actualSpend: Sum of all transaction amounts
// - transactionCount: Number of transactions
// - budgetedAmount: User-defined or default allocation
```

### 2. Budget vs. Actual

- **Budget Amount**: User-defined or calculated as a percentage of income
- **Actual Spend**: Calculated from transactions (NEVER randomized)
- **Difference**: Budget - Actual Spend
- **Trend**: Percentage variance from budget

### 3. Dynamic Updates

When you update budgets:
- Budgeted amounts change
- Actual spending stays the same (from transactions)
- Progress bars and charts update automatically
- All percentages recalculate

## Key Features

### ✅ Real Transaction Data
- All spending comes from actual transaction entries
- Transaction count is accurate
- Merchant names are realistic

### ✅ Consistent Numbers
- Numbers never change randomly
- Same transactions always produce same totals
- Reliable for testing and demos

### ✅ Realistic Scenarios
- Mix of essential and discretionary spending
- Typical monthly expenses
- Multiple income sources

### ✅ Dynamic Calculations
- Budget allocations can be changed
- Income can be updated
- All calculations update automatically

## API Integration Points

### GET `/api/budgeting/data`
Returns budget state with transaction-based actual spending:

```typescript
{
  monthlyIncome: 6500,
  totalSpent: 5039.74,  // From transactions
  totalBudgeted: 6500,
  remainingBudget: 1460.26,
  categories: [
    {
      id: 'cat_housing',
      name: 'Housing & Utilities',
      actualSpend: 1982.49,  // From transactions
      transactionCount: 7,   // From transactions
      budgetedAmount: 2275,  // User-defined
      percentOfIncome: 35,
      trend: -12.9,  // Variance from budget
      // ... other fields
    },
    // ... other categories
  ]
}
```

### PUT `/api/budgeting/income`
Updates income, recalculates budget allocations proportionally, but actual spending stays the same.

### PUT `/api/budgeting/category/:categoryId`
Updates a specific category's budget, actual spending stays the same.

## Customization

### Adding New Transactions

To add new transactions, edit `src/lib/fixtures/mockTransactions.ts`:

```typescript
{
  id: 'txn_new_001',
  date: '2025-10-13',
  merchant: 'Your Merchant',
  amount: 50.00,
  category: 'cat_food',
  categoryName: 'Food & Dining',
  type: 'expense',
  description: 'Description',
  status: 'completed',
}
```

All budget calculations will automatically update!

### Modifying Categories

To add/modify categories, edit:
1. `DEFAULT_CATEGORIES` in `budgetCategories.ts`
2. `DEFAULT_BUDGET_ALLOCATIONS` in `budgetCategories.ts`
3. Add transactions with the new category ID

### Changing Default Income

Update the fallback in `budgetStore.ts`:

```typescript
const income = monthlyIncome || transactionIncome || 6500;
```

## Testing

### Verify Transaction Totals

```typescript
import { getAllCategoriesSpending } from '@/lib/fixtures/mockTransactions';

const spending = getAllCategoriesSpending('2025-10');
spending.forEach((data, categoryId) => {
  console.log(`${categoryId}: $${data.totalSpent} (${data.transactionCount} txns)`);
});
```

### Check Budget Calculations

All budget metrics should match transaction data:
- Total spent = sum of all expense transactions
- Transaction counts = actual count per category
- Income = sum of all income transactions

## Benefits

1. **Predictable**: Same transactions always produce same results
2. **Realistic**: Based on actual spending patterns
3. **Testable**: Easy to verify calculations
4. **Maintainable**: Add/remove transactions as needed
5. **Demonstrable**: Great for demos and screenshots

## Future Enhancements

Potential improvements:
- Historical data (multiple months)
- Transaction filtering and search
- Transaction CRUD operations
- Category-specific transaction views
- Export transactions to CSV
- Import transactions from banks

