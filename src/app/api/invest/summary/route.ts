// src/app/api/invest/summary/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { mockStore } from '@/lib/mockStore';
import { PortfolioSummary, Holding, PortfolioAlert, Portfolio, RiskBand } from '@/types/investing';

// Ensure Allocation is consistent with the rest of your app
interface Allocation {
  symbol: string;
  name: string;
  assetClass: string;
  weightPct: number;
  rationale?: string;
}

/**
 * Generate mock holdings from portfolio allocations
 */
function generateMockHoldings(portfolio: Portfolio): Holding[] {
  const baseValue = 15000; // Mock portfolio value
  
  return portfolio.allocations.map((alloc) => {
    // Add some random drift
    const drift = (Math.random() - 0.5) * 6; // +/- 3%
    const currentWeightPct = alloc.weightPct + drift;
    const currentValue = (baseValue * currentWeightPct) / 100;
    
    return {
      symbol: alloc.symbol,
      name: alloc.name,
      assetClass: alloc.assetClass,
      rationale: alloc.rationale || '',
      shares: alloc.assetClass === 'cash' ? currentValue : currentValue / 100,
      costBasis: currentValue * 0.95,
      currentValue,
      currentWeightPct: Math.round(currentWeightPct * 10) / 10,
      targetWeightPct: alloc.weightPct,
      drift: Math.round(drift * 10) / 10,
      dayChange: (Math.random() - 0.5) * 2, // +/- 1%
      totalReturn: currentValue * 0.05
    };
  });
}

/**
 * Generate rebalance alerts
 */
function generateAlerts(holdings: Holding[]): PortfolioAlert[] {
  const alerts: PortfolioAlert[] = [];
  
  holdings.forEach((holding) => {
    if (Math.abs(holding.drift) > 3) {
      alerts.push({
        id: `alert_${holding.symbol}`,
        type: 'rebalance',
        severity: Math.abs(holding.drift) > 5 ? 'high' : 'medium',
        message: `${holding.symbol} is ${Math.abs(holding.drift).toFixed(1)}% ${
          holding.drift > 0 ? 'overweight' : 'underweight'
        }. Consider rebalancing.`,
        details: `Target: ${holding.targetWeightPct}%, Current: ${holding.currentWeightPct}%`,
        actionable: true,
        action: {
          label: 'View Rebalance Plan',
          handler: 'rebalance'
        },
        dismissible: true,
        createdAt: new Date().toISOString()
      });
    }
  });
  
  return alerts;
}

export async function GET(request: NextRequest) {
  try {
    const sessionKey = request.headers.get('x-ns-session');
    
    if (!sessionKey) {
      return NextResponse.json(
        { error: { code: 'INVALID_SESSION', message: 'Session key required' } },
        { status: 401 }
      );
    }
    
    const session = mockStore.getSession(sessionKey);
    
    if (!session.portfolio) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'No portfolio found' } },
        { status: 404 }
      );
    }
    
    // ✅ Ensure riskBand is a valid RiskBand type
    const riskBand = (session.portfolio.riskBand ?? 'Moderate') as RiskBand;
    
    // Generate mock holdings and performance
    const holdings = generateMockHoldings(session.portfolio as Portfolio);
    const totalValue = holdings.reduce((sum, h) => sum + h.currentValue, 0);
    const totalCostBasis = holdings.reduce((sum, h) => sum + h.costBasis, 0);
    const totalReturn = totalValue - totalCostBasis;
    const totalReturnPct = (totalReturn / totalCostBasis) * 100;
    
    // Generate alerts
    const alerts = generateAlerts(holdings);
    
    // Mock performance data
    const dayChange = (Math.random() - 0.4) * 200; // Slight upward bias
    const monthChange = (Math.random() - 0.3) * 800;
    
    const summary: PortfolioSummary = {
      portfolio: {
        ...session.portfolio,
        riskBand, // ✅ now strongly typed
        isActive: true,
      } as Portfolio, // Fix: use correct type that exists, assuming Portfolio
      holdings,
      totalValue: Math.round(totalValue),
      totalCostBasis: Math.round(totalCostBasis),
      totalReturn: Math.round(totalReturn),
      totalReturnPct: Math.round(totalReturnPct * 10) / 10,
      alerts,
      performance: {
        dayChange: Math.round(dayChange),
        dayChangePct: Math.round((dayChange / totalValue) * 1000) / 10,
        monthChange: Math.round(monthChange),
        monthChangePct: Math.round((monthChange / totalValue) * 1000) / 10,
        yearChange: Math.round(totalValue * 0.075),
        yearChangePct: 7.5,
        allTimeReturn: Math.round(totalReturn),
        allTimeReturnPct: Math.round(totalReturnPct * 10) / 10
      },
      rebalanceNeeded: alerts.some((a) => a.type === 'rebalance'),
      lastUpdated: new Date().toISOString()
    };
    
    return NextResponse.json({
      data: summary,
      meta: {
        lastUpdated: new Date().toISOString(),
        marketStatus: 'closed'
      }
    });
    
  } catch (error) {
    console.error('Portfolio summary error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch portfolio summary' } },
      { status: 500 }
    );
  }
}
