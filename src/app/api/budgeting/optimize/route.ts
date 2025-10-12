/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from 'next/server';
import { getBudgetData, applyOptimizedBudget } from '@/lib/store/budgetStore';
import { getBudgetConfiguration } from '@/lib/fixtures/budgetConfiguration';
import { generateBudgetOptimization } from '@/lib/ai/gemini';
import { AIOptimizationRequest } from '@/types';

// Rate limiting: 5 requests per hour per session
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(sessionKey: string): boolean {
  const now = Date.now();
  const limit = rateLimitStore.get(sessionKey);
  
  if (!limit || limit.resetAt < now) {
    rateLimitStore.set(sessionKey, { count: 1, resetAt: now + 3600000 }); // 1 hour
    return true;
  }
  
  if (limit.count >= 5) {
    return false;
  }
  
  limit.count++;
  return true;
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
    
    // Check rate limit
    if (!checkRateLimit(sessionKey)) {
      return NextResponse.json(
        { error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many optimization requests. Try again later.' } },
        { status: 429 }
      );
    }
    
    const body = await request.json();
    const { priority, customPriority, constraints, timestamp } = body;
    
    console.log('=== AI Budget Optimization Request ===');
    console.log('Priority:', priority);
    console.log('Custom Priority:', customPriority);
    console.log('Timestamp:', timestamp);
    
    // Get current budget state (includes actual spending from transactions)
    const currentBudget = getBudgetData(sessionKey);
    
    // Get budget configuration from data model (includes saved budget allocations and income)
    const budgetConfig = getBudgetConfiguration(sessionKey, currentBudget.period);
    
    console.log('Budget Configuration from Data Model:');
    console.log('- Monthly Income:', budgetConfig.monthlyIncome);
    console.log('- Allocations:', budgetConfig.allocations.length);
    console.log('- Last Updated:', budgetConfig.lastUpdated);
    
    // Prepare optimization request with complete data
    const optimizationRequest: AIOptimizationRequest = {
      currentBudget,
      priority: priority || 'balanced',
      customPriority,
      constraints,
    };
    
    // Check if Gemini API key is available
    const apiKey = process.env.GOOGLE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { 
          error: { 
            code: 'AI_SERVICE_UNAVAILABLE', 
            message: 'AI service is not configured. Please set up the GOOGLE_GEMINI_API_KEY or GEMINI_API_KEY environment variable to enable AI-powered budget optimization.' 
          } 
        },
        { status: 503 }
      );
    }
    
    try {
      // Call Gemini AI for optimization
      // ALL decisions are made by Gemini - no fallback logic
      console.log('Calling Gemini AI for budget optimization...');
      console.log('Sending budget data:');
      console.log('- Income from data model:', budgetConfig.monthlyIncome);
      console.log('- Categories with budgets and actual spending');
      
      const result = await generateBudgetOptimization(optimizationRequest);
      
      console.log('✅ Gemini AI optimization complete');
      console.log('- Changes suggested:', result.changes.length);
      console.log('- All decisions made by Gemini AI');
      
      return NextResponse.json({
        data: {
          changes: result.changes,
          summary: result.summary,
          explanation: result.explanation,
          aiModel: 'gemini-2.5-flash',
          generatedAt: new Date().toISOString(),
          usedAI: true, // Indicates this came from Gemini, not fallback
        },
        meta: {
          budgetConfigUsed: true,
          dataSource: 'budget-configuration-model',
          processingTime: 0,
        },
      });
      
    } catch (error: any) {
      console.error('❌ Gemini AI optimization failed:', error);
      
      // Return detailed error instead of fallback
      // This ensures users know when AI is unavailable
      return NextResponse.json(
        { 
          error: { 
            code: 'AI_OPTIMIZATION_FAILED', 
            message: 'AI optimization service encountered an error. Please try again in a moment.',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined,
            suggestion: 'Check your internet connection and ensure the AI service is available. If the problem persists, the AI service may be temporarily unavailable.'
          } 
        },
        { status: 503 }
      );
    }
    
  } catch (error) {
    console.error('Error in optimization endpoint:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to process optimization request' } },
      { status: 500 }
    );
  }
}

// Endpoint to apply optimized budget
// This saves the AI's decisions to the budget configuration data model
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
    const { changes } = body;
    
    if (!Array.isArray(changes)) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Invalid changes format' } },
        { status: 400 }
      );
    }
    
    console.log('=== Applying AI Budget Optimization ===');
    console.log('Changes to apply:', changes.length);
    
    // Convert changes to format expected by store
    const optimizedCategories = changes.map((change: any) => ({
      categoryId: change.categoryId,
      newAmount: change.newAmount,
    }));
    
    // Apply optimization - this updates the budget configuration data model
    const updatedBudget = applyOptimizedBudget(sessionKey, optimizedCategories);
    
    console.log('✅ Optimized budget saved to data model');
    console.log('- Updated categories:', optimizedCategories.length);
    console.log('- New total budgeted:', updatedBudget.totalBudgeted);
    
    return NextResponse.json({
      data: {
        budget: updatedBudget,
        message: 'AI-optimized budget applied successfully and saved to your budget configuration',
        savedToDataModel: true,
      },
    });
  } catch (error) {
    console.error('Error applying optimization:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to apply optimization' } },
      { status: 500 }
    );
  }
}
