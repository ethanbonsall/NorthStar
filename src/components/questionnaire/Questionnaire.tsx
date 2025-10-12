'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { Dashboard } from '../dashboard/Dashboard';

interface QuestionnaireData {
  age: number;
  jobStability: 'stable' | 'moderate' | 'volatile';
  incomeVariance: 'low' | 'medium' | 'high';
  location: string;
  costOfLivingMultiplier: number;
}

export function Questionnaire() {
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<Partial<QuestionnaireData>>({});
  const [showDashboard, setShowDashboard] = useState(false);
  const { updateProfile } = useAuth();

  const steps = [
    {
      title: 'Age',
      question: 'What is your current age?',
      type: 'number' as const,
      key: 'age' as keyof QuestionnaireData,
      min: 18,
      max: 100,
    },
    {
      title: 'Job Stability',
      question: 'How stable is your current job?',
      type: 'select' as const,
      key: 'jobStability' as keyof QuestionnaireData,
      options: [
        { value: 'stable', label: 'Very Stable (government, tenured position)' },
        { value: 'moderate', label: 'Moderately Stable (corporate job)' },
        { value: 'volatile', label: 'Volatile (freelance, startup, commission-based)' },
      ],
    },
    {
      title: 'Income Variance',
      question: 'How much does your income vary from month to month?',
      type: 'select' as const,
      key: 'incomeVariance' as keyof QuestionnaireData,
      options: [
        { value: 'low', label: 'Low variance (±5%)' },
        { value: 'medium', label: 'Medium variance (±15%)' },
        { value: 'high', label: 'High variance (±30%+)' },
      ],
    },
    {
      title: 'Location',
      question: 'What city do you live in?',
      type: 'text' as const,
      key: 'location' as keyof QuestionnaireData,
    },
    {
      title: 'Cost of Living',
      question: 'Is the cost of living in your area different from the national average?',
      type: 'select' as const,
      key: 'costOfLivingMultiplier' as keyof QuestionnaireData,
      options: [
        { value: 0.7, label: 'Much lower (rural areas)' },
        { value: 0.85, label: 'Lower (small cities)' },
        { value: 1.0, label: 'Average (national average)' },
        { value: 1.2, label: 'Higher (major cities)' },
        { value: 1.5, label: 'Much higher (NYC, SF, etc.)' },
      ],
    },
  ];

  const calculateRecommendations = (userData: QuestionnaireData) => {
    const { age, jobStability, incomeVariance, costOfLivingMultiplier } = userData;
    
    // Calculate monthly investment based on age and stability
    let baseMonthlyInvestment = 500; // Base amount
    
    // Adjust based on age (younger = can invest more aggressively)
    if (age < 30) baseMonthlyInvestment *= 1.2;
    else if (age > 50) baseMonthlyInvestment *= 0.8;
    
    // Adjust based on job stability
    if (jobStability === 'stable') baseMonthlyInvestment *= 1.1;
    else if (jobStability === 'volatile') baseMonthlyInvestment *= 0.7;
    
    // Adjust based on income variance
    if (incomeVariance === 'low') baseMonthlyInvestment *= 1.1;
    else if (incomeVariance === 'high') baseMonthlyInvestment *= 0.8;
    
    // Adjust for cost of living
    baseMonthlyInvestment *= costOfLivingMultiplier;
    
    // Calculate retirement target (assume 4% withdrawal rate)
    const yearsToRetirement = Math.max(65 - age, 10);
    const retirementTarget = baseMonthlyInvestment * 12 * yearsToRetirement * 25; // 25x annual expenses
    
    // Determine risk level
    let riskLevel: 'conservative' | 'moderate' | 'aggressive' = 'moderate';
    if (age < 35 && jobStability === 'stable') riskLevel = 'aggressive';
    else if (age > 55 || jobStability === 'volatile') riskLevel = 'conservative';
    
    return {
      monthlyInvestment: Math.round(baseMonthlyInvestment),
      retirementTarget: Math.round(retirementTarget),
      riskLevel,
      riskLevelLater: (riskLevel === 'aggressive' ? 'moderate' : 'conservative') as 'moderate' | 'conservative',
    };
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Calculate investment recommendations
      const recommendations = calculateRecommendations(data as QuestionnaireData);
      
      // Create profile and suggestion data
      const profile = {
        age: data.age || 25,
        zipcode: '10001', // Default zipcode
        monthlyIncome: recommendations.monthlyInvestment * 2, // Assume 2x investment as income
        incomeStability: data.jobStability === 'stable' ? 'high' : data.jobStability === 'moderate' ? 'med' : 'low',
        dependents: 0,
        hasDebt: false,
        createdAt: new Date().toISOString(),
      };
      
      const suggestion = {
        suggestedInvestPct: 20,
        suggestedBudgetPct: 80,
        suggestedInvestAmount: recommendations.monthlyInvestment,
        suggestedBudgetAmount: profile.monthlyIncome - recommendations.monthlyInvestment,
        rationale: [`Based on your ${data.jobStability} job stability and ${data.incomeVariance} income variance, we recommend investing $${recommendations.monthlyInvestment} monthly.`],
        computedAt: new Date().toISOString(),
      };

      // Ensure incomeStability matches Profile type ("low" | "med" | "high")
      // The profile object construction above already maps jobStability to valid Profile.incomeStability values

      
      updateProfile(profile as any, suggestion);
      setShowDashboard(true);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const currentStepData = steps[currentStep];

  if (showDashboard) {
    return <Dashboard />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-2xl"
      >
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold text-gray-900">{currentStepData.title}</h1>
            <span className="text-sm text-gray-500">
              {currentStep + 1} of {steps.length}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-blue-600 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              {currentStepData.question}
            </h2>

            {currentStepData.type === 'number' && (
              <Input
                type="number"
                value={data[currentStepData.key] || ''}
                onChange={(e) => setData({ ...data, [currentStepData.key]: parseInt(e.target.value) })}
                min={currentStepData.min}
                max={currentStepData.max}
                required
              />
            )}

            {currentStepData.type === 'text' && (
              <Input
                type="text"
                value={data[currentStepData.key] || ''}
                onChange={(e) => setData({ ...data, [currentStepData.key]: e.target.value })}
                required
              />
            )}

            {currentStepData.type === 'select' && (
              <div className="space-y-3">
                {currentStepData.options?.map((option) => (
                  <label
                    key={option.value}
                    className="flex items-start space-x-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <input
                      type="radio"
                      name={currentStepData.key}
                      value={option.value}
                      checked={data[currentStepData.key] === option.value}
                      onChange={(e) => setData({ ...data, [currentStepData.key]: e.target.value })}
                      className="mt-1"
                    />
                    <span className="text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 0}
          >
            Back
          </Button>
          <Button
            onClick={handleNext}
            disabled={!data[currentStepData.key]}
          >
            {currentStep === steps.length - 1 ? 'Complete' : 'Next'}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

