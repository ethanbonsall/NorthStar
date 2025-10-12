/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';
import { mockStore } from '@/lib/mockStore';
import { Portfolio, PortfolioAllocation, PortfolioSummary, Holding, PortfolioAlert } from '@/types/investing';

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
    const portfolio = session?.portfolio;
    
    console.log('Portfolio Summary - Session:', { 
      hasSession: !!session, 
      hasPortfolio: !!portfolio,
      portfolioName: portfolio?.name,
      allocationsCount: portfolio?.allocations?.length 
    });
    
    if (!portfolio) {
      console.log('Portfolio Summary - No portfolio found in session');
      return NextResponse.json(
        { error: { code: 'NO_PORTFOLIO', message: 'No portfolio found' } },
        { status: 404 }
      );
    }
    
    // Build complete portfolio summary with holdings and performance data
    const portfolioSummary = buildPortfolioSummary(portfolio);
    
    return NextResponse.json({
      data: portfolioSummary,
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
    
  } catch (error) {
    console.error('Error fetching portfolio summary:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch portfolio summary' } },
      { status: 500 }
    );
  }
}

function buildPortfolioSummary(portfolio: any): PortfolioSummary {
  // Calculate holdings from allocations with mock current values
  const holdings: Holding[] = portfolio.allocations.map((alloc: PortfolioAllocation) => {
    // Mock calculation: assume some initial investment and growth
    const monthsActive = Math.max(1, Math.floor(
      (Date.now() - new Date(portfolio.createdAt).getTime()) / (1000 * 60 * 60 * 24 * 30)
    ));
    
    // Simulate market performance (small random variation per asset)
    const marketVariation = 1 + (Math.random() * 0.04 - 0.02); // -2% to +2%
    const baseValue = portfolio.monthlyContribution * monthsActive * (alloc.weightPct / 100);
    const currentValue = baseValue * marketVariation;
    const totalReturn = currentValue - baseValue;
    
    // Current weight might drift slightly from target
    const drift = (Math.random() - 0.5) * 4; // -2% to +2% drift
    const currentWeightPct = Math.max(0, alloc.weightPct + drift);
    
    // Mock day change for this holding
    const dayChange = currentValue * (Math.random() * 0.02 - 0.01); // -1% to +1%
    
    return {
      symbol: alloc.symbol,
      name: alloc.name,
      assetClass: alloc.assetClass,
      shares: 0, // Not tracking individual shares in demo
      costBasis: baseValue,
      currentValue,
      targetWeightPct: alloc.weightPct,
      currentWeightPct,
      drift,
      rationale: alloc.rationale,
      dayChange,
      totalReturn,
    };
  });
  
  // Normalize weights to sum to exactly 100%
  const totalWeight = holdings.reduce((sum, h) => sum + h.currentWeightPct, 0);
  holdings.forEach(h => {
    h.currentWeightPct = (h.currentWeightPct / totalWeight) * 100;
  });
  
  const totalValue = holdings.reduce((sum, h) => sum + h.currentValue, 0);
  const totalCostBasis = holdings.reduce((sum, h) => sum + h.costBasis, 0);
  const totalReturn = totalValue - totalCostBasis;
  const totalReturnPct = totalCostBasis > 0 ? (totalReturn / totalCostBasis) * 100 : 0;
  
  // Calculate performance metrics
  const monthsActive = Math.max(1, Math.floor(
    (Date.now() - new Date(portfolio.createdAt).getTime()) / (1000 * 60 * 60 * 24 * 30)
  ));
  
  const daysActive = Math.max(1, Math.floor(
    (Date.now() - new Date(portfolio.createdAt).getTime()) / (1000 * 60 * 60 * 24)
  ));
  
  // Mock performance - varies slightly (realistic ranges)
  const dayChange = totalValue * (Math.random() * 0.02 - 0.01); // -1% to +1%
  const monthChange = totalValue * (Math.random() * 0.06 - 0.03); // -3% to +3%
  const yearChange = totalValue * (Math.random() * 0.2 - 0.1); // -10% to +10%
  
  // Check if rebalancing is needed
  const rebalanceNeeded = holdings.some(h => Math.abs(h.drift) > 5);
  
  // Generate alerts if needed
  const alerts: PortfolioAlert[] = [];
  
  if (rebalanceNeeded) {
    const driftedHoldings = holdings.filter(h => Math.abs(h.drift) > 5);
    alerts.push({
      id: 'alert_rebalance',
      type: 'rebalance',
      severity: 'medium',
      message: 'Portfolio Rebalancing Recommended',
      details: `${driftedHoldings.length} holding(s) have drifted more than 5% from target allocation.`,
      actionable: true,
      action: {
        label: 'Rebalance Now',
        handler: 'rebalance'
      },
      dismissible: true,
      createdAt: new Date().toISOString(),
    });
  }
  
  return {
    portfolio,
    holdings,
    totalValue,
    totalCostBasis,
    totalReturn,
    totalReturnPct,
    alerts,
    performance: {
      dayChange,
      dayChangePct: (dayChange / totalValue) * 100,
      monthChange,
      monthChangePct: (monthChange / totalValue) * 100,
      yearChange,
      yearChangePct: (yearChange / totalValue) * 100,
      allTimeReturn: totalReturn,
      allTimeReturnPct: totalReturnPct,
    },
    rebalanceNeeded,
    lastUpdated: new Date().toISOString(),
  };
}
