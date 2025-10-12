// Portfolio recommendation API with Gemini-powered personalized explanation

import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { mockStore } from '@/lib/mockStore';
import { getPortfolioOptions } from '@/lib/portfolioTemplates';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

interface UserProfile {
  age: number;
  monthlyIncome: number;
  incomeStability: string;
  hasDebt: boolean;
  dependents?: number;
}

interface UserSuggestion {
  suggestedInvestPct: number;
  suggestedInvestAmount: number;
}

function determineRiskBandFromProfile(profile: UserProfile, suggestion: UserSuggestion): string {
  const { age, incomeStability, hasDebt, dependents } = profile;
  const investPct = suggestion.suggestedInvestPct;
  
  // Conservative indicators
  if (age > 55 || hasDebt || (dependents && dependents > 2) || incomeStability === 'low') {
    return 'Conservative';
  }
  
  // Aggressive indicators
  if (age < 35 && incomeStability === 'high' && !hasDebt && investPct >= 25) {
    return 'Aggressive';
  }
  
  // Default to Moderate
  return 'Moderate';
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
    
    // Get user profile from session
    const session = mockStore.getSession(sessionKey);
    
    if (!session.profile || !session.suggestion) {
      return NextResponse.json(
        { error: { code: 'NO_PROFILE', message: 'Please complete onboarding first' } },
        { status: 400 }
      );
    }
    
    const { profile, suggestion } = session;
    
    // Normalize profile to match UserProfile type
    const normalizedProfile: UserProfile = {
      age: profile.age,
      monthlyIncome: profile.monthlyIncome,
      incomeStability: profile.incomeStability,
      hasDebt: profile.hasDebt ?? false,
      dependents: profile.dependents
    };
    
    // Determine risk band from profile
    const riskBand = determineRiskBandFromProfile(normalizedProfile, suggestion);
    
    // Get portfolio options
    const options = getPortfolioOptions(riskBand);
    const recommended = options[0]; // First one is always recommended
    const alternatives = options.slice(1);
    
    // Generate personalized explanation with Gemini
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      
      const prompt = `You are a friendly financial advisor helping someone understand why a portfolio is right for them.

User Profile:
- Age: ${normalizedProfile.age}
- Monthly Income: $${normalizedProfile.monthlyIncome}
- Income Stability: ${normalizedProfile.incomeStability}
- Dependents: ${normalizedProfile.dependents || 0}
- Has Debt: ${normalizedProfile.hasDebt ? 'Yes' : 'No'}
- Suggested Investment Amount: $${suggestion.suggestedInvestAmount}/month (${suggestion.suggestedInvestPct}% of income)

Recommended Portfolio: ${riskBand}
Portfolio Details:
${recommended.allocations.map(a => `- ${a.weightPct}% ${a.name}`).join('\n')}
Expected Return: ${recommended.expectedReturn}% annually
Risk Level: ${recommended.riskLevel}

Write a warm, personalized 3-4 sentence explanation for why this ${riskBand} portfolio is perfect for them. Use:
- Simple, everyday language (no jargon)
- Speak directly to them ("you", "your")
- Reference their specific situation (age, income stability, etc.)
- Be encouraging and supportive
- Avoid technical terms like "equity", "volatility", "asset class"

Focus on: Why this mix of investments fits their life stage, goals, and comfort level.`;

      const result = await model.generateContent(prompt);
      const explanation = result.response.text();
      
      return NextResponse.json({
        data: {
          riskBand,
          recommended,
          alternatives,
          explanation,
          monthlyContribution: suggestion.suggestedInvestAmount
        },
        meta: {
          timestamp: new Date().toISOString()
        }
      });
      
    } catch (aiError) {
      console.error('Gemini generation failed:', aiError);
      
      // Fallback explanation
      const fallbackExplanation = `Based on your profile, we recommend starting with a ${riskBand} approach. At ${normalizedProfile.age} years old with ${normalizedProfile.incomeStability} income stability, this balanced mix gives you growth potential while keeping your money safe. You're investing $${suggestion.suggestedInvestAmount} per month, which is a great start toward building wealth over time.`;
      
      return NextResponse.json({
        data: {
          riskBand,
          recommended,
          alternatives,
          explanation: fallbackExplanation,
          monthlyContribution: suggestion.suggestedInvestAmount
        },
        meta: {
          timestamp: new Date().toISOString()
        }
      });
    }
    
  } catch (error) {
    console.error('Portfolio recommendation error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to generate recommendation' } },
      { status: 500 }
    );
  }
}
