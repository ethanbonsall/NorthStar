import { NextRequest, NextResponse } from 'next/server';
import { mockStore } from '@/lib/mockStore';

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

    // Return portfolio if exists, or null
    return NextResponse.json({
      data: {
        portfolio: session.portfolio,
        alerts: [],
        performance: {
          dayChange: 0,
          monthChange: 0,
          totalReturn: 0,
        },
      },
      meta: {
        timestamp: new Date().toISOString(),
        version: 'v1',
      },
    });
  } catch (error) {
    console.error('Error in invest summary API:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    );
  }
}

