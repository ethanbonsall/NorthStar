import { SessionData, BudgetSnapshot, SubscriptionsData } from '@/types';

/**
 * In-memory mock store for demo purposes
 * Data persists only during server process lifetime
 */
class MockStore {
  private sessions: Map<string, SessionData>;

  constructor() {
    this.sessions = new Map();
  }

  /**
   * Get session data, creating default if not exists
   */
  getSession(sessionKey: string): SessionData {
    if (!this.sessions.has(sessionKey)) {
      this.sessions.set(sessionKey, this.createDefaultSession());
    }
    return this.sessions.get(sessionKey)!;
  }

  /**
   * Update session data
   */
  updateSession(sessionKey: string, updates: Partial<SessionData>): void {
    const session = this.getSession(sessionKey);
    this.sessions.set(sessionKey, { ...session, ...updates });
  }

  /**
   * Reset/delete session
   */
  resetSession(sessionKey: string): void {
    this.sessions.delete(sessionKey);
  }

  /**
   * Debug: Get all session keys (for development)
   */
  getAllSessionKeys(): string[] {
    return Array.from(this.sessions.keys());
  }

  /**
   * Debug: Get store info (for development)
   */
  getStoreInfo(): { totalSessions: number; sessionKeys: string[] } {
    return {
      totalSessions: this.sessions.size,
      sessionKeys: this.getAllSessionKeys(),
    };
  }

  /**
   * Create default empty session
   */
  private createDefaultSession(): SessionData {
    return {
      profile: null,
      suggestion: null,
      budgetSnapshots: [],
      subscriptions: null,
      riskAnswers: null,
      portfolio: null,
      insights: [],
    };
  }

  /**
   * Get mock budget data
   */
  getMockBudgetSnapshot(period: string): BudgetSnapshot {
    return {
      period,
      totalSpend: 3845.50,
      byCategory: [
        {
          name: 'Housing',
          amount: 1800,
          pctOfTotal: 46.8,
          trend: 0,
          transactions: 1,
        },
        {
          name: 'Food & Dining',
          amount: 650,
          pctOfTotal: 16.9,
          trend: 8.2,
          transactions: 42,
        },
        {
          name: 'Transportation',
          amount: 320,
          pctOfTotal: 8.3,
          trend: -5.1,
          transactions: 18,
        },
        {
          name: 'Subscriptions',
          amount: 245.50,
          pctOfTotal: 6.4,
          trend: 18.3,
          transactions: 12,
        },
        {
          name: 'Shopping',
          amount: 480,
          pctOfTotal: 12.5,
          trend: 12.0,
          transactions: 25,
        },
        {
          name: 'Utilities',
          amount: 150,
          pctOfTotal: 3.9,
          trend: 2.1,
          transactions: 3,
        },
        {
          name: 'Healthcare',
          amount: 200,
          pctOfTotal: 5.2,
          trend: 0,
          transactions: 2,
        },
      ],
      cashflow: {
        inflow: [{ date: '2025-10-01', amount: 5500 }],
        outflow: [
          { date: '2025-10-01', amount: 1800 },
          { date: '2025-10-05', amount: 125.50 },
          { date: '2025-10-08', amount: 89.25 },
        ],
      },
      kpis: {
        fixedPct: 52.3,
        variablePct: 47.7,
        savingsDelta: 1654.50,
      },
    };
  }

  /**
   * Get mock subscriptions data
   */
  getMockSubscriptions(): SubscriptionsData {
    return {
      items: [
        {
          id: 'sub_001',
          name: 'Netflix',
          category: 'Entertainment',
          monthly: 15.99,
          nextBillDate: '2025-11-05',
          trend: 0,
          status: 'active',
        },
        {
          id: 'sub_002',
          name: 'Spotify',
          category: 'Entertainment',
          monthly: 10.99,
          nextBillDate: '2025-11-12',
          trend: 0,
          status: 'active',
        },
        {
          id: 'sub_003',
          name: 'Amazon Prime',
          category: 'Shopping',
          monthly: 14.99,
          nextBillDate: '2025-11-01',
          trend: 0,
          status: 'active',
        },
        {
          id: 'sub_004',
          name: 'Gym Membership',
          category: 'Health',
          monthly: 45.00,
          nextBillDate: '2025-10-28',
          trend: 0,
          status: 'active',
        },
      ],
      totalMonthly: 86.97,
      momChange: 0,
    };
  }
}

// Singleton instance - use globalThis to ensure single instance across all API routes
// This prevents issues with Next.js hot reloading creating multiple instances
declare global {
  var __mockStore: MockStore | undefined;
}

export const mockStore = globalThis.__mockStore ?? new MockStore();

// Store the instance globally
if (!globalThis.__mockStore) {
  globalThis.__mockStore = mockStore;
}

