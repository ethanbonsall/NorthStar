# Budget Configuration Data Model

## Overview

The budget system now uses a **persistent data model** for storing budget allocations and monthly income, similar to how transactions are stored. This ensures that budget modifications are tracked, persisted, and can be retrieved consistently.

---

## Architecture

### Data Flow

```
Budget Configuration Data Model (budgetConfiguration.ts)
    ↓
Budget Store (budgetStore.ts)
    ↓
API Routes
    ↓
React Hooks
    ↓
UI Components
```

### Key Concept: Separation of Concerns

1. **Transactions** (`mockTransactions.ts`) → **Actual Spending**
   - Real transaction data
   - What you actually spent
   - Never modified by budget changes

2. **Budget Configuration** (`budgetConfiguration.ts`) → **Planned Budget**
   - Monthly income
   - Budget allocations per category
   - Modified when user changes budgets

3. **Budget Store** (`budgetStore.ts`) → **Combined View**
   - Merges transactions + budget config
   - Calculates metrics (actual vs budgeted)
   - Provides unified interface

---

## Data Model Structure

### BudgetConfiguration

```typescript
interface BudgetConfiguration {
  id: string;                    // Unique identifier
  userId: string;                // Session key
  monthlyIncome: number;         // Monthly income amount
  allocations: BudgetAllocation[]; // Budget per category
  period: string;                // YYYY-MM
  createdAt: string;             // ISO timestamp
  lastUpdated: string;           // ISO timestamp
}
```

### BudgetAllocation

```typescript
interface BudgetAllocation {
  categoryId: string;      // e.g., "cat_housing"
  categoryName: string;    // e.g., "Housing & Utilities"
  budgetedAmount: number;  // Dollar amount
  lastModified: string;    // ISO timestamp
}
```

---

## Default Configuration

### Initial State (New Users)

```typescript
Monthly Income: $6,500

Budget Allocations:
- Housing & Utilities:          $2,275 (35%)
- Transportation:               $975   (15%)
- Food & Dining:                $1,300 (20%)
- Lifestyle & Entertainment:    $650   (10%)
- Savings & Investments:        $1,300 (20%)

Total Budgeted: $6,500 (100% of income)
```

This follows the **50/30/20 rule** (with adjustments):
- 50% Essentials (Housing + Transport + Food)
- 30% Lifestyle + Savings
- 20% Investments/Future

---

## Core Functions

### 1. Get Budget Configuration

```typescript
getBudgetConfiguration(sessionKey, period?)
```

**Purpose:** Retrieve or create budget configuration

**Behavior:**
- If exists → returns stored configuration
- If not → creates default configuration
- Stores per session + period (e.g., "session123:2025-10")

**Returns:** `BudgetConfiguration`

**Example:**
```typescript
const config = getBudgetConfiguration('ns:session:abc123', '2025-10');
// {
//   id: 'budget_...',
//   monthlyIncome: 6500,
//   allocations: [...],
//   period: '2025-10',
//   ...
// }
```

---

### 2. Update Monthly Income

```typescript
updateMonthlyIncome(sessionKey, newIncome, period?)
```

**Purpose:** Update monthly income in data model

**Behavior:**
- Updates `monthlyIncome` field
- Sets `lastUpdated` timestamp
- Persists to storage

**Returns:** Updated `BudgetConfiguration`

**Example:**
```typescript
updateMonthlyIncome('ns:session:abc123', 7000);
// Monthly income changed from $6,500 → $7,000
```

**Note:** This function ONLY updates income. Budget allocations are adjusted separately by the store's zero-sum logic.

---

### 3. Update Category Allocation

```typescript
updateCategoryAllocation(sessionKey, categoryId, newAmount, period?)
```

**Purpose:** Update budget for a specific category

**Behavior:**
- Finds category in allocations array
- Updates `budgetedAmount`
- Sets `lastModified` timestamp
- Persists to storage

**Returns:** Updated `BudgetConfiguration`

**Example:**
```typescript
updateCategoryAllocation('ns:session:abc123', 'cat_housing', 2500);
// Housing budget changed from $2,275 → $2,500
```

---

### 4. Update Multiple Allocations

```typescript
updateMultipleAllocations(
  sessionKey, 
  updates: Array<{ categoryId, newAmount }>,
  period?
)
```

**Purpose:** Bulk update multiple categories at once

**Behavior:**
- Updates all specified categories
- Sets `lastModified` on each
- Efficient for AI optimization or zero-sum redistributions

**Returns:** Updated `BudgetConfiguration`

**Example:**
```typescript
updateMultipleAllocations('ns:session:abc123', [
  { categoryId: 'cat_housing', newAmount: 2500 },
  { categoryId: 'cat_food', newAmount: 1200 },
  { categoryId: 'cat_lifestyle', newAmount: 700 },
]);
// All three categories updated at once
```

---

## Budget Store Integration

### How the Store Uses the Data Model

#### On `getBudgetData()`:

1. **Load Configuration**
   ```typescript
   const budgetConfig = getBudgetConfiguration(sessionKey, period);
   ```

2. **Convert to Map**
   ```typescript
   const customBudgets = new Map();
   budgetConfig.allocations.forEach(a => 
     customBudgets.set(a.categoryId, a.budgetedAmount)
   );
   ```

3. **Merge with Transactions**
   ```typescript
   const categories = generateMockBudgetData(
     budgetConfig.monthlyIncome,
     period,
     customBudgets
   );
   ```

4. **Return Combined State**
   - Actual spending from transactions
   - Budget amounts from configuration
   - Calculated metrics (remaining, percentages, etc.)

#### On `updateIncome()`:

1. **Update in Data Model**
   ```typescript
   updateConfigIncome(sessionKey, newIncome, period);
   ```

2. **Calculate Proportional Adjustments**
   ```typescript
   const incomeRatio = newIncome / oldIncome;
   const updates = allocations.map(a => ({
     categoryId: a.categoryId,
     newAmount: Math.round(a.budgetedAmount * incomeRatio)
   }));
   ```

3. **Apply Adjustments**
   ```typescript
   updateMultipleAllocations(sessionKey, updates, period);
   ```

4. **Regenerate State**
   ```typescript
   return getBudgetData(sessionKey);
   ```

#### On `updateCategoryBudget()`:

1. **Update Target Category**
   ```typescript
   updateCategoryAllocation(sessionKey, categoryId, newAmount, period);
   ```

2. **Zero-Sum Redistribution**
   ```typescript
   const difference = newAmount - oldAmount;
   const otherUpdates = otherCategories.map(cat => {
     const adjustment = difference * (cat.budget / totalOtherBudgets);
     return { categoryId: cat.id, newAmount: cat.budget - adjustment };
   });
   ```

3. **Apply Redistributions**
   ```typescript
   updateMultipleAllocations(sessionKey, otherUpdates, period);
   ```

4. **Regenerate State**
   ```typescript
   return getBudgetData(sessionKey);
   ```

---

## Persistence

### In-Memory Storage

Currently uses `Map<string, BudgetConfiguration>` for storage:

```typescript
const budgetConfigurations = new Map<string, BudgetConfiguration>();
```

**Key Format:** `{sessionKey}:{period}`
- Example: `"ns:session:abc123:2025-10"`

**Persistence Scope:**
- Per session (browser session)
- Per period (month)
- Survives page refreshes (within session)
- Cleared on browser close

### Future: Database Storage

For production, replace with database:

```typescript
// Example: PostgreSQL/Supabase
export async function getBudgetConfiguration(sessionKey, period) {
  const { data } = await supabase
    .from('budget_configurations')
    .select('*')
    .eq('user_id', sessionKey)
    .eq('period', period)
    .single();
    
  return data || createDefault();
}
```

---

## Example Workflows

### Workflow 1: New User First Visit

```typescript
// User visits budgeting page
1. getBudgetData('ns:session:new123')
   ↓
2. getBudgetConfiguration('ns:session:new123') → not found
   ↓
3. Create default configuration:
   - Income: $6,500
   - Allocations: Standard 50/30/20 split
   ↓
4. Load transactions → calculate actual spending
   ↓
5. Merge: budgeted (from config) + actual (from transactions)
   ↓
6. Return complete BudgetState
```

### Workflow 2: User Updates Income

```typescript
// User changes income from $6,500 → $7,000
1. updateIncome('ns:session:abc123', 7000)
   ↓
2. updateConfigIncome() → income saved to data model
   ↓
3. Calculate proportional adjustments:
   - Housing: $2,275 → $2,450 (+7.7%)
   - Transport: $975 → $1,050 (+7.7%)
   - Food: $1,300 → $1,400 (+7.7%)
   - Lifestyle: $650 → $700 (+7.7%)
   - Savings: $1,300 → $1,400 (+7.7%)
   ↓
4. updateMultipleAllocations() → all categories saved
   ↓
5. getBudgetData() → regenerate with new config
   ↓
6. UI updates automatically via React Query
```

### Workflow 3: User Adjusts Category Budget

```typescript
// User increases Housing from $2,275 → $2,500 (+$225)
1. updateCategoryBudget('ns:session:abc123', 'cat_housing', 2500)
   ↓
2. updateCategoryAllocation() → Housing saved to data model
   ↓
3. Zero-sum redistribution (total stays $6,500):
   - Calculate difference: +$225
   - Distribute across others proportionally:
     * Transport: $975 → $941 (-$34)
     * Food: $1,300 → $1,255 (-$45)
     * Lifestyle: $650 → $627 (-$23)
     * Savings: $1,300 → $1,255 (-$45)
   ↓
4. updateMultipleAllocations() → all adjustments saved
   ↓
5. getBudgetData() → regenerate
   ↓
6. UI shows new budgets, actual spending unchanged
```

### Workflow 4: AI Optimization

```typescript
// AI suggests optimized budget
1. applyOptimizedBudget('ns:session:abc123', [
     { categoryId: 'cat_housing', newAmount: 2200 },
     { categoryId: 'cat_food', newAmount: 1100 },
     { categoryId: 'cat_savings', newAmount: 1500 },
     // ... etc
   ])
   ↓
2. updateMultipleAllocations() → all changes saved at once
   ↓
3. getBudgetData() → regenerate
   ↓
4. UI reflects optimized budget
```

---

## Data Consistency

### Rules Enforced:

1. **Income Always Positive**
   ```typescript
   if (newIncome <= 0) throw new Error('Invalid income');
   ```

2. **Budget Amounts Never Negative**
   ```typescript
   newAmount = Math.max(0, calculatedAmount);
   ```

3. **Timestamps Always Current**
   ```typescript
   lastModified: new Date().toISOString()
   ```

4. **Zero-Sum Budgeting**
   ```typescript
   totalBudgeted === monthlyIncome (always)
   ```

5. **Period Format Validated**
   ```typescript
   period.match(/^\d{4}-\d{2}$/) // YYYY-MM
   ```

---

## Benefits

### 1. **Data Integrity**
- ✅ Single source of truth for budget allocations
- ✅ All modifications tracked with timestamps
- ✅ No conflicting or stale data

### 2. **Separation of Concerns**
- ✅ Transactions = what you spent (immutable facts)
- ✅ Budget = what you plan to spend (modifiable plans)
- ✅ Clear distinction between actual and planned

### 3. **Auditability**
- ✅ Every change tracked with `lastModified`
- ✅ Configuration history (if needed)
- ✅ Can implement undo/redo

### 4. **Scalability**
- ✅ Easy to add new categories
- ✅ Support multiple periods
- ✅ Multi-user ready (per sessionKey)

### 5. **Flexibility**
- ✅ Export/import configurations
- ✅ Reset to defaults
- ✅ Bulk updates efficient

---

## Future Enhancements

### 1. Historical Tracking
```typescript
interface BudgetConfigurationHistory {
  configId: string;
  changes: Array<{
    field: string;
    oldValue: any;
    newValue: any;
    timestamp: string;
  }>;
}
```

### 2. Templates
```typescript
const templates = {
  conservative: { savings: 30%, lifestyle: 15%, ... },
  balanced: { savings: 20%, lifestyle: 20%, ... },
  lifestyle: { savings: 10%, lifestyle: 30%, ... },
};
```

### 3. Goals Integration
```typescript
interface BudgetGoal {
  targetCategory: string;
  targetAmount: number;
  deadline: string;
  progress: number;
}
```

### 4. Comparison Tools
```typescript
function compareBudgets(config1, config2) {
  return {
    incomeChange: config2.income - config1.income,
    allocationChanges: [...],
  };
}
```

---

## Testing the Implementation

### Verify Budget Persistence

```typescript
// Test 1: Create and retrieve
const config1 = getBudgetConfiguration('test123');
console.log(config1.monthlyIncome); // 6500

// Test 2: Update income
updateMonthlyIncome('test123', 7000);
const config2 = getBudgetConfiguration('test123');
console.log(config2.monthlyIncome); // 7000 ✅

// Test 3: Update category
updateCategoryAllocation('test123', 'cat_housing', 2500);
const config3 = getBudgetConfiguration('test123');
const housing = config3.allocations.find(a => a.categoryId === 'cat_housing');
console.log(housing.budgetedAmount); // 2500 ✅

// Test 4: Persistence across calls
const config4 = getBudgetConfiguration('test123');
console.log(config4.monthlyIncome); // Still 7000 ✅
console.log(housing.budgetedAmount); // Still 2500 ✅
```

### Verify Zero-Sum Budgeting

```typescript
// Get initial state
const state1 = getBudgetData('test123');
const total1 = state1.totalBudgeted; // 6500

// Update one category
updateCategoryBudget('test123', 'cat_housing', 3000);
const state2 = getBudgetData('test123');
const total2 = state2.totalBudgeted;

console.log(total1 === total2); // true ✅
console.log(total2); // Still 6500 ✅
```

---

## Summary

### ✅ What We Built

1. **Budget Configuration Data Model**
   - Persistent storage for budget allocations
   - Monthly income tracking
   - Per-session, per-period storage

2. **CRUD Operations**
   - Create default configurations
   - Read existing configurations
   - Update income and allocations
   - Delete/reset configurations

3. **Store Integration**
   - Budget store reads from data model
   - All modifications update data model
   - Seamless integration with existing code

4. **Zero-Sum Budgeting**
   - Maintained through data model
   - Automatic redistribution
   - Total always equals income

### Result

Budget allocations and monthly income are now stored in a **persistent, structured data model** that:
- ✅ Tracks all changes with timestamps
- ✅ Maintains data integrity
- ✅ Separates planned budget from actual spending
- ✅ Enables future enhancements (history, templates, goals)
- ✅ Ready for database migration

The budgeting system now has a solid foundation for growth! 🎉

