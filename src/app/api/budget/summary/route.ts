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

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || new Date().toISOString().slice(0, 7);

    const snapshot = mockStore.getMockBudgetSnapshot(period);

    return NextResponse.json({
      data: snapshot,
      meta: {
        timestamp: new Date().toISOString(),
        version: 'v1',
      },
    });
  } catch (error) {
    console.error('Error in budget summary API:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    );
  }
}

