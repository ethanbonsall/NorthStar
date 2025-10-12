// Investment API client
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  RiskAnswer,
  RiskAnswers,
  PortfolioOption,
  Portfolio,
  PortfolioSummary,
  ChatMessage,
  SimulationInput,
  SimulationResult,
  CreatePortfolioRequest,
} from '@/types/investing';

function getSessionKey(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('ns:sessionKey') || '';
}

export const investApi = {
  /**
   * Submit risk questionnaire answers
   */
  async submitRiskAnswers(answers: RiskAnswer[]): Promise<RiskAnswers> {
    const response = await fetch('/api/invest/risk-score', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-ns-session': getSessionKey(),
      },
      body: JSON.stringify({ answers }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to compute risk score');
    }
    
    const { data } = await response.json();
    return data;
  },
  
  /**
   * Get portfolio options for risk band
   */
  async getOptions(riskBand: string, contribution: number): Promise<{
    recommended: PortfolioOption;
    alternatives: PortfolioOption[];
  }> {
    const response = await fetch('/api/invest/options', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-ns-session': getSessionKey(),
      },
      body: JSON.stringify({ riskBand, monthlyContribution: contribution }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch portfolio options');
    }
    
    const { data } = await response.json();
    return data;
  },
  
  /**
   * Create a new portfolio
   */
  async createPortfolio(portfolio: CreatePortfolioRequest): Promise<Portfolio> {
    const response = await fetch('/api/invest/portfolio', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-ns-session': getSessionKey(),
      },
      body: JSON.stringify(portfolio),
    });
    
    if (!response.ok) {
      throw new Error('Failed to create portfolio');
    }
    
    const { data } = await response.json();
    return data.portfolio;
  },
  
  /**
   * Get portfolio summary
   */
  async getSummary(): Promise<PortfolioSummary | null> {
    const response = await fetch('/api/invest/summary', {
      headers: {
        'x-ns-session': getSessionKey(),
      },
    });
    
    if (response.status === 404) {
      return null; // No portfolio exists
    }
    
    if (!response.ok) {
      throw new Error('Failed to fetch portfolio summary');
    }
    
    const { data } = await response.json();
    return data;
  },
  
  /**
   * Send a chat message to AI copilot
   */
  async sendChatMessage(message: string, threadId?: string): Promise<ChatMessage> {
    const response = await fetch('/api/invest/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-ns-session': getSessionKey(),
      },
      body: JSON.stringify({ message, threadId }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to send chat message');
    }
    
    const { data } = await response.json();
    return data.message;
  },
  
  /**
   * Simulate portfolio changes
   */
  async simulate(input: SimulationInput): Promise<SimulationResult> {
    const response = await fetch('/api/invest/simulate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-ns-session': getSessionKey(),
      },
      body: JSON.stringify(input),
    });
    
    if (!response.ok) {
      throw new Error('Failed to simulate portfolio changes');
    }
    
    const { data } = await response.json();
    return data;
  },
  
  /**
   * Update portfolio allocations
   */
  async updatePortfolioAllocations(allocations: any[]): Promise<Portfolio> {
    const response = await fetch('/api/invest/portfolio', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-ns-session': getSessionKey(),
      },
      body: JSON.stringify({ allocations }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to update portfolio allocations');
    }
    
    const { data } = await response.json();
    return data.portfolio;
  },
};

