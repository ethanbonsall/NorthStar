/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';
import { getBudgetData } from '@/lib/store/budgetStore';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { BudgetState, BudgetCategory } from '@/types';

const apiKey = process.env.GOOGLE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || '');

export async function GET(request: NextRequest) {
  try {
    const sessionKey = request.headers.get('x-ns-session');
    
    if (!sessionKey) {
      return NextResponse.json(
        { error: { code: 'INVALID_SESSION', message: 'Session key required' } },
        { status: 401 }
      );
    }
    
    const budgetData = getBudgetData(sessionKey);
    
    // If no API key, return a fallback summary
    if (!apiKey) {
      return NextResponse.json({
        data: {
          summary: generateFallbackSummary(budgetData),
          generatedAt: new Date().toISOString(),
        },
      });
    }
    
    try {
      // Generate AI summary using Gemini
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      
      const prompt = buildSummaryPrompt(budgetData);
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const summary = response.text();
      
      return NextResponse.json({
        data: {
          summary,
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (aiError) {
      console.error('AI generation error:', aiError);
      // Fallback to rule-based summary if AI fails
      return NextResponse.json({
        data: {
          summary: generateFallbackSummary(budgetData),
          generatedAt: new Date().toISOString(),
        },
      });
    }
  } catch (error) {
    console.error('Error generating budget summary:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to generate summary' } },
      { status: 500 }
    );
  }
}

function buildSummaryPrompt(budgetData: any): string {
  const { monthlyIncome, categories, totalSpent, totalBudgeted, remainingBudget } = budgetData;
  
  // Sort categories by actual spend (descending)
  const sortedBySpend = [...categories].sort((a, b) => b.actualSpend - a.actualSpend);
  
  // Calculate category percentages of total spend
  const categoryBreakdown = categories.map((cat: any) => {
    const percentOfSpend = ((cat.actualSpend / totalSpent) * 100).toFixed(1);
    const budgetStatus = cat.actualSpend > cat.budgetedAmount ? 'over' : 'under';
    const budgetDiff = Math.abs(cat.budgetedAmount - cat.actualSpend);
    return {
      name: cat.name,
      actualSpend: cat.actualSpend,
      percentOfSpend,
      budgetStatus,
      budgetDiff,
    };
  });
  
  return `You are a friendly financial advisor. Provide a concise, conversational summary of this user's budget in 3-4 sentences.

BUDGET DATA:
- Monthly Income: $${monthlyIncome}
- Total Spent: $${totalSpent}
- Savings Rate: ${(((monthlyIncome - totalSpent) / monthlyIncome) * 100).toFixed(1)}%

SPENDING BREAKDOWN (by actual spend):
${sortedBySpend.map((cat: any) => {
  const pct = ((cat.actualSpend / totalSpent) * 100).toFixed(1);
  return `- ${cat.name}: $${cat.actualSpend} (${pct}% of spending)`;
}).join('\n')}

BUDGET ADHERENCE:
${categoryBreakdown.map((cat: any) => 
  `- ${cat.name}: ${cat.budgetStatus} budget by $${cat.budgetDiff}`
).join('\n')}

INSTRUCTIONS:
1. Start with a greeting and overall financial health assessment
2. Identify the TOP spending category and comment on it
3. Note what the budget appears to prioritize (e.g., savings, housing, lifestyle)
4. Mention if they're staying within budget or overspending
5. Keep it friendly, positive, and under 100 words
6. Use dollar amounts where relevant
7. Don't use bullet points - write in natural paragraphs

Example tone: "Great job managing your finances! Your spending is primarily focused on..."`;
}

function generateFallbackSummary(budgetData: BudgetState): string {
  const { monthlyIncome, categories, totalSpent } = budgetData;
  
  // Find top spending category
  const topCategory = categories.reduce((max: BudgetCategory, cat: BudgetCategory) => 
    cat.actualSpend > max.actualSpend ? cat : max
  );
  
  const savingsRate = (((monthlyIncome - totalSpent) / monthlyIncome) * 100).toFixed(1);
  const topCategoryPercent = ((topCategory.actualSpend / totalSpent) * 100).toFixed(1);
  
  // Determine budget focus
  const essentialSpend = categories
    .filter((cat: BudgetCategory) => cat.isEssential)
    .reduce((sum: number, cat: BudgetCategory) => sum + cat.actualSpend, 0);
  const essentialPercent = ((essentialSpend / totalSpent) * 100).toFixed(0);
  
  let focus = 'balanced living';
  if (Number(essentialPercent) > 70) {
    focus = 'essential expenses and stability';
  } else {
    const savingsCategory = categories.find((cat: BudgetCategory) => cat.name.includes('Savings'));
    const lifestyleCategory = categories.find((cat: BudgetCategory) => cat.name.includes('Lifestyle'));
    
    if (savingsCategory && savingsCategory.actualSpend > totalSpent * 0.25) {
      focus = 'savings and future planning';
    } else if (lifestyleCategory && lifestyleCategory.actualSpend > totalSpent * 0.15) {
      focus = 'lifestyle and entertainment';
    }
  }
  
  return `Hello! Your budget looks healthy with a ${savingsRate}% savings rate this month. Your spending is primarily focused on ${topCategory.name.toLowerCase()}, which accounts for ${topCategoryPercent}% of your total expenses at $${topCategory.actualSpend.toFixed(2)}. Overall, your financial priorities lean toward ${focus}. You're managing your income of $${monthlyIncome.toFixed(2)} well, keeping expenses in check while maintaining your lifestyle goals. Keep up the great work!`;
}

