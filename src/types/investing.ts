// Investing Domain Types

// Risk Assessment
export interface RiskQuestion {
  id: string;
  text: string;
  type: 'choice' | 'likert' | 'numeric';
  options: Array<{
    value: number;
    label: string;
  }>;
  weight: number;
  explanation: string;
  category?: 'timeline' | 'tolerance' | 'capacity' | 'knowledge' | 'goals';
}

export interface RiskAnswer {
  questionId: string;
  value: number;
  label: string;
}

export type RiskBand = 'Conservative' | 'Moderate' | 'Aggressive';

export interface RiskAnswers {
  answers: RiskAnswer[];
  riskScore: number;
  riskBand: RiskBand;
  computedAt: string;
  profileContext?: {
    age: number;
    timeline: string;
    goals: string[];
  };
}

// Portfolio Models
export type AssetClass = 'equity' | 'bond' | 'cash' | 'alternative';

export interface PortfolioAllocation {
  symbol: string;
  name: string;
  assetClass: AssetClass;
  weightPct: number;
  currentWeightPct?: number;
  rationale: string;
  expenseRatio?: number;
  dividendYield?: number;
}

export interface PortfolioOption {
  name: RiskBand;
  description: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  allocations: PortfolioAllocation[];
  expectedReturn: number;
  volatility: number;
  maxDrawdown: number;
  timeHorizon: string;
  bestFor: string[];
  historicalReturns?: {
    year1: number;
    year3: number;
    year5: number;
    year10: number;
  };
}

export interface Portfolio {
  id: string;
  userId: string;
  name: string;
  riskBand: RiskBand;
  allocations: PortfolioAllocation[];
  monthlyContribution: number;
  createdAt: string;
  lastRebalancedAt?: string;
  lastModifiedAt?: string;
  isActive: boolean;
}

export interface Holding {
  symbol: string;
  name: string;
  assetClass: string;
  rationale: string;
  shares: number;
  costBasis: number;
  currentValue: number;
  currentWeightPct: number;
  targetWeightPct: number;
  drift: number;
  dayChange: number;
  totalReturn: number;
}

export interface PortfolioAlert {
  id: string;
  type: 'rebalance' | 'contribution' | 'performance' | 'market' | 'info';
  severity: 'low' | 'medium' | 'high';
  message: string;
  details?: string;
  actionable: boolean;
  action?: {
    label: string;
    handler: string;
  };
  dismissible: boolean;
  createdAt: string;
}

export interface PortfolioSummary {
  portfolio: Portfolio;
  holdings: Holding[];
  totalValue: number;
  totalCostBasis: number;
  totalReturn: number;
  totalReturnPct: number;
  alerts: PortfolioAlert[];
  performance: {
    dayChange: number;
    dayChangePct: number;
    monthChange: number;
    monthChangePct: number;
    yearChange: number;
    yearChangePct: number;
    allTimeReturn: number;
    allTimeReturnPct: number;
  };
  rebalanceNeeded: boolean;
  lastUpdated: string;
}

// AI Chat Models
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  suggestions?: string[];
  actions?: ChatAction[];
}

export interface ChatAction {
  label: string;
  action: 'simulate' | 'navigate' | 'explain' | 'execute';
  params: Record<string, unknown>;
}

export interface ChatThread {
  id: string;
  userId: string;
  messages: ChatMessage[];
  context: {
    portfolio: Portfolio;
    recentActivity: string[];
  };
  createdAt: string;
  updatedAt: string;
}

// Simulation Models
export interface SimulationInput {
  basePortfolio: Portfolio;
  changes: {
    allocations?: PortfolioAllocation[];
    monthlyContribution?: number;
    riskBand?: string;
  };
  projection?: {
    years: number;
    assumedReturn?: number;
  };
}

export interface SimulationResult {
  newAllocations: PortfolioAllocation[];
  impact: {
    expectedReturnChange: number;
    volatilityChange: number;
    maxDrawdownChange: number;
  };
  projection?: {
    years: number;
    finalValue: number;
    totalContributions: number;
    totalGains: number;
    averageReturn: number;
  };
  risks: string[];
  opportunities: string[];
}

// API Request/Response types
export interface CreatePortfolioRequest {
  name: string;
  riskBand: RiskBand;
  allocations: PortfolioAllocation[];
  monthlyContribution: number;
}

export interface RiskScoreRequest {
  answers: RiskAnswer[];
}

export interface RiskScoreResponse {
  riskScore: number;
  riskBand: RiskBand;
  explanation: string;
  computedAt: string;
}

export interface OptionsRequest {
  riskBand: string;
  monthlyContribution: number;
  profile?: {
    age: number;
    timeline: string;
  };
}

export interface OptionsResponse {
  recommended: PortfolioOption;
  alternatives: PortfolioOption[];
  reasoning: string;
}

export interface ChatRequest {
  threadId?: string;
  message: string;
  context?: {
    portfolioId: string;
    currentView?: string;
  };
}

export interface ChatResponse {
  threadId: string;
  message: ChatMessage;
  suggestedFollowUps?: string[];
}

