/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';
import { getTransactionsByCategory } from '@/lib/fixtures/mockTransactions';

// ✅ use `any` for the context to avoid Vercel’s type validation error
export async function GET(request: NextRequest, context: any) {
  const { categoryId } = context.params;

  try {
    const sessionKey = request.headers.get('x-ns-session');

    if (!sessionKey) {
      return NextResponse.json(
        { error: { code: 'INVALID_SESSION', message: 'Session key required' } },
        { status: 401 }
      );
    }

    const period =
      request.nextUrl.searchParams.get('period') ||
      new Date().toISOString().slice(0, 7);

    // Get transactions for this category
    const transactions = getTransactionsByCategory(period, categoryId);

    // Calculate summary
    const totalAmount = transactions.reduce((sum, txn) => sum + txn.amount, 0);
    const transactionCount = transactions.length;

    return NextResponse.json({
      data: {
        categoryId,
        period,
        transactions,
        summary: {
          totalAmount,
          transactionCount,
          averageAmount:
            transactionCount > 0 ? totalAmount / transactionCount : 0,
        },
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch transactions',
        },
      },
      { status: 500 }
    );
  }
}
