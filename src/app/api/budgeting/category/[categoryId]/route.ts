/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';
import { updateCategoryBudget } from '@/lib/store/budgetStore';

// ✅ do NOT type the second argument manually — let Next.js infer it
export async function PUT(request: NextRequest, context: any) {
  const { categoryId } = context.params;

  try {
    const sessionKey = request.headers.get('x-ns-session');

    if (!sessionKey) {
      return NextResponse.json(
        { error: { code: 'INVALID_SESSION', message: 'Session key required' } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { budgetedAmount } = body;

    if (budgetedAmount == null || budgetedAmount < 0) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Invalid budget amount' } },
        { status: 400 }
      );
    }

    const updatedBudget = updateCategoryBudget(sessionKey, categoryId, budgetedAmount);
    const category = updatedBudget.categories.find((c) => c.id === categoryId);

    if (!category) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Category not found' } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: {
        category: {
          id: category.id,
          name: category.name,
          budgetedAmount: category.budgetedAmount,
          percentOfIncome: category.percentOfIncome,
        },
        totalBudgeted: updatedBudget.totalBudgeted,
        remainingBudget: updatedBudget.remainingBudget,
      },
    });
  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to update category' } },
      { status: 500 }
    );
  }
}
