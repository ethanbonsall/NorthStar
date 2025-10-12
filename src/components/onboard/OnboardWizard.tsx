'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Profile, FinanceSuggestion } from '@/types';
import { computeInvestmentSuggestion } from '@/lib/finance';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { ResultsPanel } from './ResultsPanel';

export function OnboardWizard() {
  const router = useRouter();
  const { updateProfile } = useAuth();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    age: '',
    zipcode: '',
    monthlyIncome: '',
    incomeStability: 'med' as 'low' | 'med' | 'high',
    dependents: '',
    hasDebt: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [suggestion, setSuggestion] = useState<FinanceSuggestion | null>(null);

  // Calculate suggestion whenever relevant fields change
  useEffect(() => {
    if (formData.age && formData.monthlyIncome) {
      const profile: Profile = {
        age: parseInt(formData.age),
        zipcode: formData.zipcode || '00000',
        monthlyIncome: parseFloat(formData.monthlyIncome),
        incomeStability: formData.incomeStability,
        dependents: formData.dependents ? parseInt(formData.dependents) : 0,
        hasDebt: formData.hasDebt,
        createdAt: new Date().toISOString(),
      };

      try {
        const computed = computeInvestmentSuggestion(profile);
        setSuggestion(computed);
      } catch (error) {
        console.error('Error computing suggestion:', error);
      }
    }
  }, [formData]);

  const validateStep = (currentStep: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (currentStep === 1) {
      const age = parseInt(formData.age);
      if (!formData.age) {
        newErrors.age = 'Age is required';
      } else if (age < 16 || age > 100) {
        newErrors.age = 'Age must be between 16 and 100';
      }
    }

    if (currentStep === 2) {
      if (!formData.zipcode) {
        newErrors.zipcode = 'ZIP code is required';
      } else if (!/^\d{5}$/.test(formData.zipcode)) {
        newErrors.zipcode = 'Please enter a valid 5-digit ZIP code';
      }
    }

    if (currentStep === 3) {
      const income = parseFloat(formData.monthlyIncome);
      if (!formData.monthlyIncome) {
        newErrors.monthlyIncome = 'Monthly income is required';
      } else if (income <= 0) {
        newErrors.monthlyIncome = 'Income must be greater than 0';
      } else if (income < 500) {
        newErrors.monthlyIncome = 'Income seems too low. Please verify.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    setStep(step - 1);
    setErrors({});
  };

  const handleComplete = () => {
    if (!suggestion) return;

    const profile: Profile = {
      age: parseInt(formData.age),
      zipcode: formData.zipcode,
      monthlyIncome: parseFloat(formData.monthlyIncome),
      incomeStability: formData.incomeStability,
      dependents: formData.dependents ? parseInt(formData.dependents) : undefined,
      hasDebt: formData.hasDebt,
      createdAt: new Date().toISOString(),
    };

    updateProfile(profile, suggestion);
    router.push('/dashboard');
  };

  const updateField = (field: string, value: string | boolean) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome to NorthStar</h1>
          <p className="text-lg text-gray-600">
            Let's personalize your financial journey in just a few steps
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Step {step} of {totalSteps}</span>
            <span className="text-sm text-gray-500">{Math.round(progress)}% complete</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>
                  {step === 1 && "Let's start with your age"}
                  {step === 2 && "Where are you located?"}
                  {step === 3 && "Tell us about your income"}
                </CardTitle>
                <p className="text-sm text-gray-600 mt-2">
                  {step === 1 && "This helps us understand your investment timeline"}
                  {step === 2 && "We'll adjust recommendations based on cost of living"}
                  {step === 3 && "This determines your investment and budget capacity"}
                </p>
              </CardHeader>
              <CardContent>
                {/* Step 1: Age */}
                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <Input
                        label="Your Age"
                        type="number"
                        placeholder="e.g., 28"
                        value={formData.age}
                        onChange={(e) => updateField('age', e.target.value)}
                        error={errors.age}
                        min="16"
                        max="100"
                      />
                      <p className="mt-2 text-sm text-gray-500">
                        Your age helps us determine the right balance between growth and stability
                      </p>
                    </div>

                    {/* Optional: Dependents */}
                    <div>
                      <Input
                        label="Number of Dependents (Optional)"
                        type="number"
                        placeholder="e.g., 0"
                        value={formData.dependents}
                        onChange={(e) => updateField('dependents', e.target.value)}
                        min="0"
                        max="20"
                      />
                      <p className="mt-2 text-sm text-gray-500">
                        This includes children or others who rely on your income
                      </p>
                    </div>
                  </div>
                )}

                {/* Step 2: Location */}
                {step === 2 && (
                  <div className="space-y-6">
                    <div>
                      <Input
                        label="ZIP Code"
                        type="text"
                        placeholder="e.g., 94105"
                        value={formData.zipcode}
                        onChange={(e) => updateField('zipcode', e.target.value)}
                        error={errors.zipcode}
                        maxLength={5}
                      />
                      <p className="mt-2 text-sm text-gray-500">
                        We use this to account for regional cost of living differences
                      </p>
                    </div>

                    {/* Optional: Debt Status */}
                    <div>
                      <label className="flex items-center space-x-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.hasDebt}
                          onChange={(e) => updateField('hasDebt', e.target.checked)}
                          className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            I have high-interest debt
                          </div>
                          <div className="text-xs text-gray-500">
                            Credit cards, personal loans, etc. (not mortgage)
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>
                )}

                {/* Step 3: Income */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div>
                      <Input
                        label="Monthly Net Income"
                        type="number"
                        placeholder="e.g., 5500"
                        value={formData.monthlyIncome}
                        onChange={(e) => updateField('monthlyIncome', e.target.value)}
                        error={errors.monthlyIncome}
                        min="0"
                        step="100"
                      />
                      <p className="mt-2 text-sm text-gray-500">
                        Your take-home pay after taxes (monthly average if it varies)
                      </p>
                    </div>

                    <div>
                      <Select
                        label="Income Stability"
                        value={formData.incomeStability}
                        onChange={(e) => updateField('incomeStability', e.target.value)}
                        options={[
                          { value: 'low', label: 'Variable (freelance, commission, seasonal)' },
                          { value: 'med', label: 'Moderate (some variability)' },
                          { value: 'high', label: 'Stable (salary, predictable income)' },
                        ]}
                      />
                      <p className="mt-2 text-sm text-gray-500">
                        More stable income allows for higher investment allocation
                      </p>
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
                  <div>
                    {step > 1 && (
                      <Button variant="outline" onClick={handleBack}>
                        Back
                      </Button>
                    )}
                  </div>
                  <div className="flex items-center space-x-3">
                    {step < totalSteps ? (
                      <Button onClick={handleNext}>
                        Next Step
                      </Button>
                    ) : (
                      <Button
                        onClick={handleComplete}
                        disabled={!suggestion}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Continue to Dashboard
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-1">
            <ResultsPanel suggestion={suggestion} />
          </div>
        </div>

        {/* Footer Disclaimer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500">
            NorthStar is an educational tool. This is not financial advice. 
            Consult a licensed advisor for personalized recommendations.
          </p>
        </div>
      </div>
    </div>
  );
}

