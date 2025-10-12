// Portfolio options API

import { NextRequest, NextResponse } from 'next/server';
import { getPortfolioOptions, getRecommendedPortfolio } from '@/lib/portfolioTemplates';

export async function POST(request: NextRequest) {
  try {
    const sessionKey = request.headers.get('x-ns-session');
    
    if (!sessionKey) {
      return NextResponse.json(
        { error: { code: 'INVALID_SESSION', message: 'Session key required' } },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { riskBand, monthlyContribution } = body;
    
    if (!riskBand || !monthlyContribution) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Risk band and monthly contribution required' } },
        { status: 400 }
      );
    }
    
    // Get portfolio options
    const options = getPortfolioOptions(riskBand);
    const recommended = getRecommendedPortfolio(riskBand);
    const alternatives = options.filter(o => o.name !== riskBand);
    
    // Generate reasoning
    const reasoning = `Based on your ${riskBand} risk profile, we recommend a portfolio with ${
      recommended.allocations.find(a => a.assetClass === 'equity')?.weightPct || 0
    }% equity allocation. This balances growth potential with your risk tolerance.`;
    
    return NextResponse.json({
      data: {
        recommended,
        alternatives,
        reasoning
      },
      meta: {
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Portfolio options error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch portfolio options' } },
      { status: 500 }
    );
  }
}

