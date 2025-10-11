export interface User {
  id: string;
  email: string;
  age?: number;
  jobStability?: 'stable' | 'moderate' | 'volatile';
  incomeVariance?: 'low' | 'medium' | 'high';
  location?: string;
  costOfLivingMultiplier?: number;
  monthlyInvestment?: number;
  retirementTarget?: number;
  riskLevel?: 'conservative' | 'moderate' | 'aggressive';
  riskLevelLater?: 'conservative' | 'moderate' | 'aggressive';
}

export interface PortfolioItem {
  id: string;
  name: string;
  symbol: string;
  weight: number;
  category: 'stocks' | 'bonds' | 'commodities' | 'real-estate' | 'cash';
  explanation: string;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface Portfolio {
  items: PortfolioItem[];
  totalValue: number;
  expectedReturn: number;
  riskScore: number;
}

