import { NextRequest, NextResponse } from 'next/server';
import { updateIncome } from '@/lib/store/budgetStore';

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

