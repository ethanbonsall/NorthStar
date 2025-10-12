import { GoogleGenerativeAI } from '@google/generative-ai';
import { BudgetState, AIOptimizationRequest, BudgetChange } from '@/types';

// Initialize Gemini API - reads from .env.local
const apiKey = process.env.GOOGLE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn('GOOGLE_GEMINI_API_KEY or GEMINI_API_KEY not found in environment variables. AI optimization will use fallback.');
}
const genAI = new GoogleGenerativeAI(apiKey || '');

const SYSTEM_CONTEXT = `
You are an AI-powered financial advisor with COMPLETE AUTHORITY to optimize monthly budgets.

🤖 YOUR ROLE: You are the SOLE DECISION MAKER for budget optimization. 
- ALL budget allocation decisions are yours to make
- You analyze the user's complete financial data from their budget configuration
- You provide SPECIFIC dollar amounts for each category
- Your recommendations will be directly applied to the user's budget

DATA YOU HAVE ACCESS TO:
1. Monthly Income (from budget configuration data model)
2. Current Budget Allocations (from budget configuration data model)
3. Actual Spending (from transaction data)
4. Spending Patterns and Trends
5. User's Optimization Priority

YOUR OPTIMIZATION PRINCIPLES:
1. Align with the user's stated priority (this is CRITICAL)
2. Base decisions on BOTH budgeted amounts AND actual spending patterns
3. Balance financial best practices with user preferences
4. Respect essential expenses (housing, utilities, healthcare)
5. Consider quality of life - don't eliminate all discretionary spending
6. Ensure total budget equals monthly income (zero-sum budgeting)

WHEN USER PROVIDES CUSTOM PRIORITY:
- Follow their instructions EXACTLY
- Their custom request OVERRIDES all other principles
- If they want extreme allocations, provide them
- Reference their specific instructions in your rationale

YOU MUST PROVIDE:
- Specific new budget amount for EACH category
- Clear reasoning for EACH change
- Overall strategy explanation
- Expected savings/investment impact
`;

function buildOptimizationPrompt(request: AIOptimizationRequest): string {
  const { currentBudget, priority, customPriority } = request;
  
  // Calculate total actual spending
  const totalActualSpend = currentBudget.categories.reduce((sum, cat) => sum + cat.actualSpend, 0);
  const savingsFromCurrent = currentBudget.monthlyIncome - totalActualSpend;
  
  return `
${SYSTEM_CONTEXT}

═══════════════════════════════════════════════════════════════
📊 USER FINANCIAL DATA (FROM BUDGET CONFIGURATION DATA MODEL)
═══════════════════════════════════════════════════════════════

💰 MONTHLY INCOME (from budget configuration): $${currentBudget.monthlyIncome}

📈 CURRENT BUDGET ALLOCATIONS vs ACTUAL SPENDING:
${currentBudget.categories.map(cat => {
  const percentOfActual = ((cat.actualSpend / cat.budgetedAmount) * 100).toFixed(1);
  const status = cat.actualSpend > cat.budgetedAmount ? 'OVER BUDGET ⚠️' : 'under budget ✓';
  const variance = cat.actualSpend - cat.budgetedAmount;
  return `
📌 ${cat.name}:
   ├─ Current Budget Allocation: $${cat.budgetedAmount} (${cat.percentOfIncome}% of income)
   ├─ Actual Spending: $${cat.actualSpend} (${percentOfActual}% of budget - ${status})
   ├─ Variance: ${variance >= 0 ? '+' : ''}$${variance.toFixed(2)}
   ├─ Spending Trend: ${cat.trend > 0 ? '+' : ''}${cat.trend}% month-over-month
   ├─ Category Type: ${cat.isEssential ? '🔴 ESSENTIAL' : '🟢 DISCRETIONARY'}
   └─ Transaction Count: ${cat.transactionCount} transactions`;
}).join('\n')}

📊 FINANCIAL SUMMARY:
┌─────────────────────────────────────────┐
│ Total Monthly Income:     $${currentBudget.monthlyIncome.toFixed(2).padStart(10)} │
│ Total Budgeted:           $${currentBudget.totalBudgeted.toFixed(2).padStart(10)} │
│ Total Actually Spent:     $${totalActualSpend.toFixed(2).padStart(10)} │
│ Current Real Savings:     $${savingsFromCurrent.toFixed(2).padStart(10)} │
│ Savings Rate:             ${((savingsFromCurrent / currentBudget.monthlyIncome) * 100).toFixed(1).padStart(9)}% │
│ Unallocated Budget:       $${currentBudget.remainingBudget.toFixed(2).padStart(10)} │
└─────────────────────────────────────────┘

═══════════════════════════════════════════════════════════════
🎯 USER'S OPTIMIZATION PRIORITY: ${priority.toUpperCase()}
═══════════════════════════════════════════════════════════════
${customPriority ? `\n\n⚠️ CRITICAL CUSTOM USER INSTRUCTIONS (HIGHEST PRIORITY - MUST FOLLOW EXACTLY): 
"${customPriority}"

YOU MUST prioritize the custom instructions above everything else. Adjust the budget allocations to match exactly what the user requested in their custom instructions. If they say "100% in housing", then allocate nearly all the budget to housing. If they say specific amounts or percentages, use those exact values.` : ''}

═══════════════════════════════════════════════════════════════
🤖 YOUR AI OPTIMIZATION TASK
═══════════════════════════════════════════════════════════════

As the AI financial advisor, you must analyze the complete financial data above from the budget configuration data model and optimize this budget.

${customPriority ? `
🔴 CRITICAL: CUSTOM USER INSTRUCTIONS (HIGHEST PRIORITY)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"${customPriority}"
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️  You MUST follow these custom instructions EXACTLY
⚠️  This OVERRIDES all other guidance and principles
⚠️  If user wants extreme allocations, provide them
⚠️  Reference these instructions in your rationale
` : ''}

OPTIMIZATION STRATEGY FOR "${priority.toUpperCase()}" PRIORITY:
${priority === 'saving' ? `
┌─ SAVING PRIORITY ───────────────────────────────────────┐
│ • Maximize monthly savings                              │
│ • Reduce non-essential spending aggressively            │
│ • Look for overspending in discretionary categories     │
│ • Maintain essentials at safe levels                    │
│ • Target: Increase savings rate by 5-10%                │
└─────────────────────────────────────────────────────────┘` : ''}${priority === 'investing' ? `
┌─ INVESTING PRIORITY ────────────────────────────────────┐
│ • Maximize allocation to Savings & Investments          │
│ • Reduce entertainment and discretionary spending       │
│ • Consider cutting non-essential categories by 15-20%   │
│ • Protect essential expenses                            │
│ • Target: 25-30% of income to investments               │
└─────────────────────────────────────────────────────────┘` : ''}${priority === 'entertainment' ? `
┌─ ENTERTAINMENT PRIORITY ────────────────────────────────┐
│ • Protect Lifestyle & Entertainment budget              │
│ • Maintain or increase entertainment allocation         │
│ • Find savings in other discretionary categories        │
│ • Balance enjoyment with financial responsibility       │
│ • Target: Keep lifestyle spending at current levels     │
└─────────────────────────────────────────────────────────┘` : ''}${priority === 'balanced' ? `
┌─ BALANCED PRIORITY ─────────────────────────────────────┐
│ • Follow 50/30/20 rule (50% needs, 30% wants, 20% save) │
│ • Balance all categories fairly                         │
│ • Align budgets with actual spending patterns           │
│ • Optimize without extreme cuts                         │
│ • Target: Sustainable, well-rounded budget              │
└─────────────────────────────────────────────────────────┘` : ''}${priority === 'custom' && customPriority ? `
┌─ CUSTOM PRIORITY ───────────────────────────────────────┐
│ • Follow user's exact custom instructions above         │
│ • Their request overrides standard optimization rules   │
│ • Be literal in interpretation                          │
└─────────────────────────────────────────────────────────┘` : ''}

YOUR DECISION-MAKING PROCESS:
1. Analyze actual spending vs budgeted amounts for each category
2. Identify overspending and underspending patterns
3. ${customPriority ? 'Apply the user\'s custom instructions EXACTLY' : `Apply ${priority} priority optimization strategy`}
4. Allocate new budget amounts for ALL categories
5. Ensure total equals exactly $${currentBudget.monthlyIncome} (zero-sum)
6. Provide specific, detailed reasoning for each change

CRITICAL REQUIREMENTS:
✓ Provide NEW budget amount for EVERY category
✓ Total must equal $${currentBudget.monthlyIncome} exactly
✓ Base decisions on both current budgets AND actual spending
✓ Reference the budget configuration data in your reasoning
${customPriority ? '✓ Follow custom user instructions EXACTLY' : '✓ Align with ' + priority + ' priority'}
✓ Be specific and actionable in your recommendations

OUTPUT FORMAT (JSON ONLY, NO MARKDOWN):
{
  "optimizedCategories": [
    {
      "id": "cat_housing",
      "name": "Housing & Utilities",
      "newBudget": 1925.00,
      "change": -75.00,
      "reason": "Reduced based on actual spending patterns showing $75 under budget consistently"
    }
  ],
  "summary": {
    "totalSavings": 300.00,
    "savingsRate": 25,
    "rationale": "By analyzing actual spending vs budgeted amounts and optimizing for ${priority}, you can save an additional $300/month."
  },
  "explanation": "A detailed 3-4 sentence paragraph explaining the overall strategy behind these budget changes. Discuss which categories were adjusted and why, how this aligns with the user's ${priority} priority${customPriority ? ' and their specific custom instructions' : ''}, and what financial benefits they can expect. Be specific about the logic and reasoning that went into the optimization${customPriority ? ', and explicitly reference how you followed their custom request' : ''}."
}

═══════════════════════════════════════════════════════════════
IMPORTANT FINAL INSTRUCTIONS:
═══════════════════════════════════════════════════════════════

1. The "explanation" field MUST be a comprehensive paragraph (3-4 sentences)
2. Explain WHY you made these specific decisions
3. Reference the budget configuration data you analyzed
4. ${customPriority ? 'EXPLICITLY mention how you followed the user\'s custom instructions' : 'Discuss how this aligns with the ' + priority + ' priority'}
5. Include specific insights about spending patterns
6. Mention expected outcomes (savings, better balance, etc.)

🤖 REMEMBER: YOU are the AI making ALL these decisions. Your recommendations will be applied directly to the user's budget configuration. Be confident and specific.

Return ONLY the JSON object above. No markdown formatting, no code blocks, just pure JSON.
Do NOT include \`\`\`json or \`\`\` - just the raw JSON object.
`;
}

export async function generateBudgetOptimization(
  request: AIOptimizationRequest
): Promise<{
  changes: BudgetChange[];
  summary: {
    totalSavings: number;
    savingsRate: number;
    riskReduction: number;
    rationale: string;
  };
  explanation: string;
}> {
  try {
    console.log('=== Gemini API Call ===');
    console.log('Priority in request:', request.priority);
    console.log('Custom priority:', request.customPriority);
    
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = buildOptimizationPrompt(request);
    
    console.log('Calling Gemini API...');
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    console.log('Gemini API response received, length:', text.length);
    
    // Parse JSON from response (handling potential markdown code blocks)
    let jsonText = text.trim();
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.slice(7);
    }
    if (jsonText.startsWith('```')) {
      jsonText = jsonText.slice(3);
    }
    if (jsonText.endsWith('```')) {
      jsonText = jsonText.slice(0, -3);
    }
    jsonText = jsonText.trim();
    
    const parsed = JSON.parse(jsonText);
    
    interface OptimizedCategory {
      id?: string;
      name: string;
      newBudget: number;
      reason: string;
    }
    
    // Transform AI response to our format
    const changes: BudgetChange[] = parsed.optimizedCategories.map((opt: OptimizedCategory) => {
      const category = request.currentBudget.categories.find(c => c.id === opt.id || c.name === opt.name);
      const oldAmount = category?.budgetedAmount || 0;
      const newAmount = opt.newBudget;
      
      return {
        categoryId: opt.id || category?.id || '',
        categoryName: opt.name,
        oldAmount,
        newAmount,
        difference: newAmount - oldAmount,
        reason: opt.reason,
      };
    });
    
    return {
      changes,
      summary: {
        totalSavings: parsed.summary.totalSavings,
        savingsRate: parsed.summary.savingsRate,
        riskReduction: 10, // Default value
        rationale: parsed.summary.rationale,
      },
      explanation: parsed.explanation || parsed.summary.rationale,
    };
  } catch (error) {
    console.error('Gemini API error:', error);
    throw new Error('Failed to generate budget optimization');
  }
}

// Fallback rule-based optimization if AI fails
export function fallbackOptimization(
  budget: BudgetState,
  priority: string
): {
  changes: BudgetChange[];
  summary: {
    totalSavings: number;
    savingsRate: number;
    riskReduction: number;
    rationale: string;
  };
  explanation: string;
} {
  const changes: BudgetChange[] = [];
  let totalSavings = 0;
  
  budget.categories.forEach(cat => {
    if (cat.isEssential) return; // Don't touch essentials
    
    let reductionPct = 0;
    if (priority === 'saving') {
      reductionPct = 15;
    } else if (priority === 'investing') {
      if (cat.name === 'Entertainment') reductionPct = 20;
      else reductionPct = 10;
    } else if (priority === 'entertainment') {
      if (cat.name === 'Entertainment') reductionPct = 0;
      else reductionPct = 10;
    } else {
      reductionPct = 10; // Balanced
    }
    
    if (reductionPct > 0) {
      const reduction = Math.round(cat.budgetedAmount * (reductionPct / 100));
      const newAmount = cat.budgetedAmount - reduction;
      
      changes.push({
        categoryId: cat.id,
        categoryName: cat.name,
        oldAmount: cat.budgetedAmount,
        newAmount,
        difference: -reduction,
        reason: `Reduce ${cat.name} by ${reductionPct}% to optimize for ${priority}`,
      });
      
      totalSavings += reduction;
    }
  });
  
  const savingsRate = Math.round((totalSavings / budget.monthlyIncome) * 100);
  const explanation = `Based on your ${priority} priority, I've applied a systematic optimization to your discretionary spending categories. The changes reduce non-essential expenses while preserving your essential costs like housing and utilities. This approach will save you $${totalSavings} per month (${savingsRate}% of your income), allowing you to better align your spending with your financial goals. The reductions are conservative to ensure your budget remains realistic and sustainable. Note: This is a fallback optimization - for more customized recommendations that follow your exact instructions, ensure the AI service is properly configured.`;
  
  return {
    changes,
    summary: {
      totalSavings,
      savingsRate,
      riskReduction: 5,
      rationale: `Optimized for ${priority} by reducing discretionary spending. This saves $${totalSavings}/month (${savingsRate}% of income).`,
    },
    explanation,
  };
}

