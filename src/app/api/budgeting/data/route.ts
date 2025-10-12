import { NextRequest, NextResponse } from 'next/server';
import { getBudgetData } from '@/lib/store/budgetStore';

export async function GET(request: NextRequest) {
  try {
    const sessionKey = request.headers.get('x-ns-session');
    
    if (!sessionKey) {
      return NextResponse.json(
        { error: { code: 'INVALID_SESSION', message: 'Session key required' } },
        { status: 401 }
      );
    }
    
    const period = request.nextUrl.searchParams.get('period');
    const budgetData = getBudgetData(sessionKey);
    
    return NextResponse.json({
      data: budgetData,
      meta: {
        timestamp: new Date().toISOString(),
        version: 'v1',
      },
    });
  } catch (error) {
    console.error('Error fetching budget data:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch budget data' } },
      { status: 500 }
    );
  }
}

