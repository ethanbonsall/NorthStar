// Portfolio creation/update API

import { NextRequest, NextResponse } from 'next/server';
import { mockStore } from '@/lib/mockStore';
import { Portfolio } from '@/types/investing';
import { validateAllocation } from '@/lib/investing';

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
    const { name, riskBand, allocations, monthlyContribution } = body;
    
    // Validate input
    if (!name || !riskBand || !allocations || !monthlyContribution) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Missing required fields' } },
        { status: 400 }
      );
    }
    
    // Validate allocations
    const validation = validateAllocation(allocations);
    if (!validation.valid) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: validation.error } },
        { status: 400 }
      );
    }
    
    // Create portfolio
    const portfolio: Portfolio = {
      id: `port_${crypto.randomUUID()}`,
      userId: sessionKey,
      name,
      riskBand,
      allocations,
      monthlyContribution,
      createdAt: new Date().toISOString(),
      isActive: true
    };
    
    // Store in session
    const session = mockStore.getSession(sessionKey);
    mockStore.updateSession(sessionKey, {
      ...session,
      portfolio
    });
    
    const storeInfo = mockStore.getStoreInfo();
    console.log('Portfolio Created:', { 
      portfolioId: portfolio.id, 
      portfolioName: portfolio.name,
      sessionKey,
      allocationsCount: portfolio.allocations.length 
    });
    console.log('Store Info After Creation:', storeInfo);
    
    // Verify it was stored
    const verifySession = mockStore.getSession(sessionKey);
    console.log('Portfolio Verification:', { 
      hasPortfolio: !!verifySession?.portfolio,
      storedPortfolioName: verifySession?.portfolio?.name
    });
    
    return NextResponse.json({
      data: {
        portfolioId: portfolio.id,
        portfolio,
        message: 'Portfolio created successfully'
      },
      meta: {
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Portfolio creation error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to create portfolio' } },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const sessionKey = request.headers.get('x-ns-session');
    
    if (!sessionKey) {
      return NextResponse.json(
        { error: { code: 'INVALID_SESSION', message: 'Session key required' } },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { allocations } = body;
    
    // Validate input
    if (!allocations) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Allocations required' } },
        { status: 400 }
      );
    }
    
    // Validate allocations
    const validation = validateAllocation(allocations);
    if (!validation.valid) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: validation.error } },
        { status: 400 }
      );
    }
    
    // Get current portfolio
    const session = mockStore.getSession(sessionKey);
    const portfolio = session?.portfolio;
    
    if (!portfolio) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'No portfolio found' } },
        { status: 404 }
      );
    }
    
    // Update portfolio allocations
    const updatedPortfolio = {
      ...portfolio,
      allocations,
      lastModifiedAt: new Date().toISOString(),
    } as Portfolio;
    
    // Store in session
    mockStore.updateSession(sessionKey, {
      ...session,
      portfolio: updatedPortfolio
    });
    
    return NextResponse.json({
      data: {
        portfolio: updatedPortfolio,
        message: 'Portfolio updated successfully'
      },
      meta: {
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Portfolio update error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to update portfolio' } },
      { status: 500 }
    );
  }
}

