import { NextRequest, NextResponse } from 'next/server';
import { updateIncome } from '@/lib/store/budgetStore';
import { mockStore } from '@/lib/mockStore';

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
    const { monthlyIncome } = body;
    
    if (!monthlyIncome || monthlyIncome <= 0 || monthlyIncome > 1000000) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Invalid income amount' } },
        { status: 400 }
      );
    }
    
    const updatedBudget = updateIncome(sessionKey, monthlyIncome);
    
    // Also update the profile and suggestion to keep them in sync
    const session = mockStore.getSession(sessionKey);
    if (session.profile && session.suggestion) {
      // Calculate new investment amount based on existing percentage
      const investPct = session.suggestion.suggestedInvestPct;
      const newInvestAmount = Math.round((session.profile.monthlyIncome * investPct) / 100);
      const newBudgetAmount = session.profile.monthlyIncome - newInvestAmount;
      
      // Update profile with new budget amount (which is what budgeting system uses)
      // Note: We keep the original monthlyIncome in profile, but update the budget allocation
      mockStore.updateSession(sessionKey, {
        suggestion: {
          ...session.suggestion,
          suggestedBudgetAmount: monthlyIncome,
          // Recalculate investment amount if needed
          suggestedInvestAmount: session.profile.monthlyIncome - monthlyIncome,
        },
      });
    }
    
    return NextResponse.json({
      data: {
        monthlyIncome: updatedBudget.monthlyIncome,
        categories: updatedBudget.categories,
        totalBudgeted: updatedBudget.totalBudgeted,
        remainingBudget: updatedBudget.remainingBudget,
        message: 'Income updated successfully',
      },
    });
  } catch (error) {
    console.error('Error updating income:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to update income' } },
      { status: 500 }
    );
  }
}

