import { NextRequest, NextResponse } from 'next/server';
import { getUpcomingEvents } from '@/lib/store/budgetStore';

export async function GET(request: NextRequest) {
  try {
    const sessionKey = request.headers.get('x-ns-session');
    
    if (!sessionKey) {
      return NextResponse.json(
        { error: { code: 'INVALID_SESSION', message: 'Session key required' } },
        { status: 401 }
      );
    }
    
    const events = getUpcomingEvents(sessionKey);
    
    const totalUpcomingExpenses = events
      .filter(e => e.type === 'subscription')
      .reduce((sum, e) => sum + e.amount, 0);
    
    const totalUpcomingIncome = events
      .filter(e => e.type === 'income')
      .reduce((sum, e) => sum + e.amount, 0);
    
    return NextResponse.json({
      data: {
        events,
        totalUpcomingExpenses,
        totalUpcomingIncome,
      },
    });
  } catch (error) {
    console.error('Error fetching upcoming events:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch events' } },
      { status: 500 }
    );
  }
}

