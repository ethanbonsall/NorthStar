/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { profile } = await request.json();

    if (!profile) {
      return NextResponse.json({ error: 'Profile data is required' }, { status: 400 });
    }

    // Check if API key is configured
    if (!process.env.GEMINI_API_KEY) {
      // Return rule-based fallback suggestions
      return NextResponse.json({ 
        suggestions: generateFallbackSuggestions(profile) 
      });
    }

    // Build comprehensive prompt for Gemini
    const systemPrompt = `You are a financial advisor analyzing a user's profile during their NorthStar onboarding. Generate 3-4 personalized, actionable insights and tips based on their specific situation.

═══════════════════════════════════════════════════════════════
📊 USER PROFILE DATA
═══════════════════════════════════════════════════════════════

Age: ${profile.age || 'Not specified'}
Location (ZIP): ${profile.zipcode || 'Not specified'}
Monthly Income: $${profile.monthlyIncome || 0}
Income Stability: ${profile.incomeStability || 'Not specified'} (low/med/high)
${profile.dependents ? `Dependents: ${profile.dependents}` : 'No dependents mentioned'}
${profile.hasDebt !== undefined ? `High-Interest Debt: ${profile.hasDebt ? 'Yes' : 'No'}` : ''}

Suggested Investment: $${profile.suggestedInvestAmount || 0}/month (${profile.suggestedInvestPct || 0}%)
Suggested Budget: $${profile.suggestedBudgetAmount || 0}/month (${profile.suggestedBudgetPct || 0}%)

═══════════════════════════════════════════════════════════════
🎯 YOUR TASK
═══════════════════════════════════════════════════════════════

Generate 3-4 personalized financial insights for this user. Each insight should be:
1. **Specific to their situation** - Reference their age, income, debt status, etc.
2. **Actionable** - Provide clear guidance they can act on
3. **Educational** - Help them understand WHY this matters
4. **Encouraging** - Be positive and supportive
5. **Concise** - One sentence per insight (max 25 words)

INSIGHT CATEGORIES TO CONSIDER:
- Age-based strategy (time horizon, risk tolerance, compound growth potential)
- Income optimization (maximizing savings/investment rate based on their income level)
- Debt management (if applicable - prioritize high-interest debt)
- Risk tolerance (based on age, dependents, stability)
- Emergency fund guidance (3-6 months expenses)
- Investment timeline (retirement planning, major life goals)
- Tax efficiency strategies
- Diversification principles

TONE GUIDELINES:
- Be supportive and encouraging
- Use "you" and "your" to personalize
- Avoid jargon or explain terms simply
- Be realistic but optimistic
- Focus on long-term wealth building

═══════════════════════════════════════════════════════════════
⚡ OUTPUT FORMAT (JSON ONLY - NO MARKDOWN)
═══════════════════════════════════════════════════════════════

Return ONLY a JSON array of 3-4 strings. Each string is one insight.

Example:
["Your age gives you 35+ years of compound growth potential - time is your biggest asset", "With stable income, you can confidently invest $X monthly without stressing your budget", "Building a 3-month emergency fund first provides peace of mind for long-term investing"]

IMPORTANT: Return ONLY the JSON array. No markdown, no code blocks, just the raw JSON.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: systemPrompt
          }]
        }],
        generationConfig: {
          temperature: 0.8,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 512,
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error response:', errorText);
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    // Parse the JSON response
    let suggestions: string[] = [];
    try {
      // Clean the response - remove markdown code blocks if present
      let cleanedText = text.trim();
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.slice(7);
      }
      if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.slice(3);
      }
      if (cleanedText.endsWith('```')) {
        cleanedText = cleanedText.slice(0, -3);
      }
      cleanedText = cleanedText.trim();
      
      suggestions = JSON.parse(cleanedText);
      
      // Validate that we got an array of strings
      if (!Array.isArray(suggestions) || suggestions.length === 0) {
        throw new Error('Invalid suggestions format');
      }
      
      // Limit to 4 suggestions max
      suggestions = suggestions.slice(0, 4);
    } catch (parseError) {
      console.error('Failed to parse Gemini suggestions:', parseError);
      // Fall back to rule-based suggestions
      suggestions = generateFallbackSuggestions(profile);
    }

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error('Error generating suggestions:', error);
    
    // Fallback to rule-based suggestions
    const profile = await request.json().then(data => data.profile);
    return NextResponse.json({ 
      suggestions: generateFallbackSuggestions(profile) 
    });
  }
}

function generateFallbackSuggestions(profile: any): string[] {
  const suggestions: string[] = [];
  const age = parseInt(profile.age) || 30;
  const income = parseFloat(profile.monthlyIncome) || 0;
  
  // Age-based suggestion
  if (age < 30) {
    suggestions.push('Your age gives you 35+ years of compound growth potential - time is your biggest asset');
  } else if (age < 45) {
    suggestions.push('You\'re in peak earning years - maximizing investment now accelerates wealth building');
  } else {
    suggestions.push('Focus on preservation and steady growth to build a secure retirement foundation');
  }
  
  // Income-based suggestion
  if (profile.incomeStability === 'high') {
    suggestions.push('Stable income allows you to invest confidently without stressing your budget');
  } else if (profile.incomeStability === 'low') {
    suggestions.push('Build a 6-month emergency fund first to handle income variability with confidence');
  } else {
    suggestions.push('Consider automating investments to ensure consistent contributions every month');
  }
  
  // Debt-based suggestion
  if (profile.hasDebt) {
    suggestions.push('Prioritize paying off high-interest debt (>8% APR) before aggressive investing');
  }
  
  // Dependents suggestion
  if (profile.dependents && parseInt(profile.dependents) > 0) {
    suggestions.push('With dependents, ensure adequate emergency funds and consider life insurance coverage');
  }
  
  // General suggestion
  suggestions.push('Diversification across asset classes reduces risk while capturing market growth');
  
  return suggestions.slice(0, 4);
}

