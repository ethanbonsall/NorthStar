import { NextRequest, NextResponse } from 'next/server';
import { mockStore } from '@/lib/mockStore';
import { updateMonthlyIncome } from '@/lib/fixtures/budgetConfiguration';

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

    return NextResponse.json({
      data: {
        profile: session.profile,
        suggestion: session.suggestion,
      },
      meta: {
        timestamp: new Date().toISOString(),
        version: 'v1',
      },
    });
  } catch (error) {
    console.error('Error in profile GET API:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    );
  }
}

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
    const { profile, suggestion } = body;

    mockStore.updateSession(sessionKey, {
      profile,
      suggestion,
    });

    // Initialize budget configuration with the onboarded monthly income
    // This ensures the budgeting system uses the correct income from onboarding
    if (profile && profile.monthlyIncome && suggestion && suggestion.suggestedBudgetAmount) {
      const period = new Date().toISOString().slice(0, 7);
      updateMonthlyIncome(sessionKey, suggestion.suggestedBudgetAmount, period);
    }

    return NextResponse.json({
      data: {
        success: true,
        profile,
        suggestion,
      },
      meta: {
        timestamp: new Date().toISOString(),
        version: 'v1',
      },
    });
  } catch (error) {
    console.error('Error in profile POST API:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    );
  }
}

