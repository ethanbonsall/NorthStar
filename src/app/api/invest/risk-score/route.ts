// Risk score calculation API

import { NextRequest, NextResponse } from 'next/server';
import { computeRiskScore, getRiskBand, generateRiskRationale } from '@/lib/investing';
import { RiskAnswer } from '@/types/investing';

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
    const { answers } = body as { answers: RiskAnswer[] };
    
    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Invalid answers' } },
        { status: 400 }
      );
    }
    
    // Compute risk score
    const riskScore = computeRiskScore(answers);
    const riskBand = getRiskBand(riskScore);
    const rationale = generateRiskRationale(riskScore, riskBand, answers);
    
    const result = {
      answers,
      riskScore,
      riskBand,
      computedAt: new Date().toISOString(),
      explanation: rationale.join('. ')
    };
    
    return NextResponse.json({
      data: result,
      meta: {
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Risk score calculation error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to compute risk score' } },
      { status: 500 }
    );
  }
}

