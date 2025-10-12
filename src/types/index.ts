// Core User Profile Types
export interface Profile {
  age: number; // 16-100
  zipcode: string; // For COL calculations
  monthlyIncome: number; // Net monthly income (USD)
  incomeStability: 'low' | 'med' | 'high';
  dependents?: number; // Optional
  hasDebt?: boolean; // Optional
  createdAt: string; // ISO timestamp
}

// Finance Suggestion Types
export interface FinanceSuggestion {
  suggestedInvestPct: number; // 0-100
  suggestedBudgetPct: number; // 0-100
  suggestedInvestAmount: number; // USD
  suggestedBudgetAmount: number; // USD
  rationale: string[]; // Explanation bullets
  computedAt: string; // ISO timestamp
}

// Budget Types
export interface CategorySpend {
  name: string; // 'Housing', 'Food', 'Transport', etc.
  amount: number;
  pctOfTotal: number;
  trend: number; // MoM change %
  transactions?: number; // Count
}

export interface DataPoint {
  date: string;
  amount: number;
}

export interface BudgetSnapshot {
  period: string; // 'YYYY-MM'
  totalSpend: number;
  byCategory: CategorySpend[];
  cashflow: {
    inflow: DataPoint[];
    outflow: DataPoint[];
  };
  kpis: {
    fixedPct: number;
    variablePct: number;
    savingsDelta: number;
  };
}

export interface Subscription {
  id: string;
  name: string;
  category: string;
  monthly: number; // USD
  nextBillDate: string; // ISO date
  trend: number; // Change from previous billing
  status: 'active' | 'paused' | 'flagged';
  merchantLogo?: string;
}

export interface SubscriptionsData {
  items: Subscription[];
  totalMonthly: number;
  momChange: number;
}

// Investment Types
export interface RiskQuestion {
  id: string;
  text: string;
  type: 'likert' | 'choice' | 'numeric';
  options?: string[];
  weight: number; // For scoring
}

export interface RiskAnswers {
  answers: { qid: string; value: string | number }[];
  riskScore: number; // 0-100
  riskBand: 'Conservative' | 'Moderate' | 'Aggressive';
  computedAt: string;
}

export interface PortfolioAllocation {
  symbol: string; // ETF ticker
  name: string; // Full name
  assetClass: 'equity' | 'bond' | 'cash' | 'alternative';
  weightPct: number; // Target weight
  currentWeightPct?: number; // Actual weight (if holdings exist)
  rationale: string; // Why this asset
}

export interface PortfolioOption {
  name: 'Conservative' | 'Moderate' | 'Aggressive';
  description: string;
  allocations: PortfolioAllocation[];
  expectedReturn: number; // Annual %
  volatility: number; // Annual %
  maxDrawdown: number; // Historical worst %
}

export interface Portfolio {
  id: string;
  userId: string; // Session key
  name: string;
  riskBand: string;
  allocations: PortfolioAllocation[];
  monthlyContribution: number;
  createdAt: string;
  lastRebalancedAt?: string;
  lastModifiedAt?: string;
  isActive: boolean;
}

export interface PortfolioAlert {
  type: 'rebalance' | 'contribution' | 'info';
  severity: 'low' | 'medium' | 'high';
  message: string;
  actionable: boolean;
}

export interface PortfolioSummary {
  portfolio: Portfolio;
  totalValue: number; // Paper trading value
  alerts: PortfolioAlert[];
  performance: {
    dayChange: number;
    monthChange: number;
    totalReturn: number;
  };
}

// AI Insight Types
export interface Insight {
  id: string;
  type: 'budget' | 'invest';
  title: string;
  text: string;
  impactEstimate?: number; // USD savings or return %
  confidence: 'low' | 'med' | 'high';
  actionRef?: string; // Link to relevant UI section
  createdAt: string;
}

// Session Data
export interface SessionData {
  profile: Profile | null;
  suggestion: FinanceSuggestion | null;
  budgetSnapshots: BudgetSnapshot[];
  subscriptions: SubscriptionsData | null;
  riskAnswers: RiskAnswers | null;
  portfolio: Portfolio | null;
  insights: Insight[];
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  meta?: {
    timestamp: string;
    version: string;
  };
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: string | Record<string, unknown>;
  };
}

// Budgeting Page Types
export interface BudgetCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  actualSpend: number;
  budgetedAmount: number;
  percentOfIncome: number;
  transactionCount: number;
  trend: number;
  isEssential: boolean;
}

export interface BudgetState {
  monthlyIncome: number;
  categories: BudgetCategory[];
  totalSpent: number;
  totalBudgeted: number;
  remainingBudget: number;
  period: string;
  lastUpdated: string;
}

export interface UpcomingEvent {
  id: string;
  type: 'subscription' | 'income';
  title: string;
  amount: number;
  date: string;
  category?: string;
  status: 'pending' | 'confirmed' | 'overdue';
  merchantLogo?: string;
  isRecurring: boolean;
  nextOccurrence?: string;
}

export interface AIOptimizationRequest {
  currentBudget: BudgetState;
  priority: 'balanced' | 'saving' | 'investing' | 'entertainment' | 'custom';
  customPriority?: string;
  constraints?: {
    lockCategories?: string[];
    minSavingsRate?: number;
  };
}

export interface BudgetChange {
  categoryId: string;
  categoryName: string;
  oldAmount: number;
  newAmount: number;
  difference: number;
  reason: string;
}

export interface AIOptimizationResponse {
  optimizedCategories: BudgetCategory[];
  changes: BudgetChange[];
  summary: {
    totalSavings: number;
    savingsRate: number;
    riskReduction: number;
    rationale: string;
  };
  aiModel: string;
  generatedAt: string;
}

// Transaction Types
export interface Transaction {
  id: string;
  date: string; // ISO date string
  merchant: string;
  amount: number;
  category: string;
  categoryName: string;
  type: 'income' | 'expense';
  description: string;
  status: 'pending' | 'completed' | 'cancelled';
  notes?: string;
  tags?: string[];
}

// Budget Configuration Types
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
