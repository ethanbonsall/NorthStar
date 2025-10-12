# Income and Budget Data Synchronization

## Overview
This document explains how monthly income entered during onboarding flows through the application and stays synchronized across the dashboard and budgeting pages.

## Data Flow

### 1. Onboarding Flow
When a new user completes onboarding:

1. **User Input**: User enters their monthly income in `/app/onboard/page.tsx` (Step 3)
2. **Profile Creation**: The `OnboardWizard` component creates a `Profile` object with:
   - `monthlyIncome`: The user's total monthly net income
3. **Financial Suggestion**: Based on the profile, a `FinanceSuggestion` is calculated with:
   - `suggestedBudgetAmount`: The amount allocated for budgeting (e.g., 75% of income)
   - `suggestedInvestAmount`: The amount allocated for investing (e.g., 25% of income)
4. **Save to Session**: The profile and suggestion are saved to:
   - Frontend: `localStorage` via `AuthContext`
   - Backend: Session storage via `/api/session/profile` POST endpoint

### 2. Budget Configuration Initialization
When the profile is saved (in `/api/session/profile` POST):

```typescript
// Initialize budget configuration with the onboarded monthly income
if (profile && profile.monthlyIncome && suggestion && suggestion.suggestedBudgetAmount) {
  const period = new Date().toISOString().slice(0, 7);
  updateMonthlyIncome(sessionKey, suggestion.suggestedBudgetAmount, period);
}
```

This ensures the budgeting system starts with the correct budget allocation from onboarding.

### 3. Budget Data Model
The budget configuration is stored in `/lib/fixtures/budgetConfiguration.ts`:

```typescript
interface BudgetConfiguration {
  id: string;
  userId: string;
  monthlyIncome: number;  // This is the suggestedBudgetAmount
  allocations: BudgetAllocation[];
  period: string;
  createdAt: string;
  lastUpdated: string;
}
```

**Important**: The `monthlyIncome` field in `BudgetConfiguration` actually stores the **budget amount** (not total income), which comes from `suggestion.suggestedBudgetAmount`.

### 4. Dashboard Display
The dashboard (`/components/dashboard/Dashboard.tsx`) displays:

```typescript
// Monthly Income Card - from profile
monthlyIncome: profile.monthlyIncome

// Investment Target Card - from suggestion
investAmount: suggestion.suggestedInvestAmount
investPct: suggestion.suggestedInvestPct

// Budget Target Card - from suggestion
budgetAmount: suggestion.suggestedBudgetAmount
budgetPct: suggestion.suggestedBudgetPct

// Spending Data - from budget API
totalSpend: data from /api/budgeting/data
categories: data from /api/budgeting/data
```

### 5. Budgeting Page Display
The budgeting page (`/app/budgeting/page.tsx`) displays:

```typescript
// Income Section
income: budgetData.monthlyIncome  // This is suggestedBudgetAmount
totalSpent: budgetData.totalSpent
totalBudgeted: budgetData.totalBudgeted
remainingBudget: budgetData.remainingBudget

// Category Allocations
categories: budgetData.categories  // Each has budgetedAmount and actualSpend
```

## Synchronization Points

### Point 1: Profile Initialization
**File**: `/app/api/session/profile/route.ts`
- When profile is saved, budget configuration is initialized with `suggestion.suggestedBudgetAmount`
- Ensures first-time users have correct budget allocation

### Point 2: Budget Data Loading
**File**: `/lib/store/budgetStore.ts` > `getBudgetData()`
- Checks if profile exists with suggestion
- Uses `suggestion.suggestedBudgetAmount` if available
- Falls back to stored configuration if not
- Ensures budget always reflects the user's allocation

### Point 3: Income Updates
**File**: `/app/api/budgeting/income/route.ts`
- When user updates income in budgeting page
- Updates budget configuration
- Syncs with profile suggestion
- Maintains consistency across both data models

## Key Relationships

```
User's Total Monthly Income (Profile)
    ↓
Split during onboarding
    ↓
├─→ Investment Amount (25% default)
│   └─→ Used by investing features
│
└─→ Budget Amount (75% default)
    └─→ Used by budgeting features
        ├─→ Allocated to categories
        └─→ Tracked against actual spending
```

## Data Sources by Component

### Dashboard KPI Cards
- **Monthly Income**: `profile.monthlyIncome`
- **Investment Target**: `suggestion.suggestedInvestAmount`
- **Budget Target**: `suggestion.suggestedBudgetAmount`
- **Spending Data**: `/api/budgeting/data` (real transactions)

### Budgeting Page
- **Total Monthly Income**: `profile.monthlyIncome` (from profile)
- **Budget Allocation**: `suggestion.suggestedBudgetAmount` (from suggestion)
- **Category Budgets**: `budgetData.categories` (from configuration)
- **Actual Spending**: `budgetData.categories[].actualSpend` (from transactions)

## Update Flows

### User Changes Income in Budgeting Page
1. User edits income in `IncomeSection` component
2. Calls `/api/budgeting/income` PUT endpoint
3. Updates `BudgetConfiguration.monthlyIncome`
4. Updates `suggestion.suggestedBudgetAmount` in session
5. Proportionally adjusts all category allocations
6. React Query invalidates cache
7. UI updates with new values

### User Changes Category Budget
1. User edits category in `BudgetTable` component
2. Calls `/api/budgeting/category/[categoryId]` PUT endpoint
3. Updates specific category allocation
4. Redistributes to other categories (zero-sum budgeting)
5. React Query invalidates cache
6. UI updates with new allocations

## Important Notes

1. **Budget vs Income**: The budgeting system's "monthlyIncome" field actually stores the **budget allocation**, not the total income. This is by design to separate investment from budget.

2. **Single Source of Truth**: 
   - Profile income: Stored in `AuthContext` and session
   - Budget allocation: Stored in `BudgetConfiguration`
   - Actual spending: Calculated from transactions

3. **Synchronization**: All three data models stay in sync through:
   - Initial setup during onboarding
   - Profile checks in `getBudgetData()`
   - Update synchronization in income API

4. **Dashboard Data**: The dashboard now fetches real budget data from the API instead of using hardcoded mock data, ensuring all numbers are synchronized.

5. **Budgeting Page Display**: The `IncomeSection` component now clearly shows:
   - **Total Monthly Income**: Read-only display from `profile.monthlyIncome`
   - **Budget Allocation**: Editable amount from `suggestion.suggestedBudgetAmount` (what's available for budgeting)
   - All percentages are calculated against the budget allocation, not total income
   - This makes it clear how much is available for budgeting vs investing

## Future Enhancements

1. Add ability to adjust investment/budget split after onboarding
2. Historical tracking of income changes over time
3. Budget rollover between periods
4. Income source tracking (multiple income streams)

