'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Profile, FinanceSuggestion } from '@/types';
import { computeInvestmentSuggestion, formatCurrency } from '@/lib/finance';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { ResultsPanel } from './ResultsPanel';
import { OnboardChatAssistant, OnboardChatButton } from './OnboardChatAssistant';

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
  const [adjustedSuggestion, setAdjustedSuggestion] = useState<FinanceSuggestion | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);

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

  const handleComplete = async () => {
    const finalSuggestion = adjustedSuggestion || suggestion;
    if (!finalSuggestion) return;

    const profile: Profile = {
      age: parseInt(formData.age),
      zipcode: formData.zipcode,
      monthlyIncome: parseFloat(formData.monthlyIncome),
      incomeStability: formData.incomeStability,
      dependents: formData.dependents ? parseInt(formData.dependents) : undefined,
      hasDebt: formData.hasDebt,
      createdAt: new Date().toISOString(),
    };

    await updateProfile(profile, finalSuggestion);
    
    // Pre-fetch and cache investment recommendation for a smooth experience
    try {
      const sessionKey = localStorage.getItem('ns:sessionKey');
      const response = await fetch('/api/invest/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-ns-session': sessionKey || '',
        },
      });
      
      if (response.ok) {
        const { data } = await response.json();
        // Cache the recommendation so it's ready when user navigates to /investing
        localStorage.setItem('ns:investRecommendation', JSON.stringify(data));
      }
    } catch (error) {
      // Non-critical error - user can still navigate to investing page
      console.error('Failed to pre-fetch investment recommendation:', error);
    }
    
    router.push('/dashboard');
  };

  const handleInvestmentSliderChange = (newInvestPct: number, fromPreset?: string) => {
    if (!suggestion) return;

    const monthlyIncome = parseFloat(formData.monthlyIncome);
    const budgetPct = 100 - newInvestPct;
    const investAmount = Math.round((monthlyIncome * newInvestPct) / 100 / 10) * 10;
    const budgetAmount = monthlyIncome - investAmount;

    setAdjustedSuggestion({
      ...suggestion,
      suggestedInvestPct: newInvestPct,
      suggestedBudgetPct: budgetPct,
      suggestedInvestAmount: investAmount,
      suggestedBudgetAmount: budgetAmount,
    });

    // Update selected preset if this change came from a preset button
    if (fromPreset !== undefined) {
      setSelectedPreset(fromPreset);
    } else {
      // Clear selected preset when slider is manually moved
      setSelectedPreset(null);
    }
  };

  const updateField = (field: string, value: string | boolean) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;
  const displaySuggestion = adjustedSuggestion || suggestion;

  return (
    <div className="min-h-screen bg-black grid-background relative overflow-hidden">
      {/* Ambient light effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10 py-12 px-4">
        {/* Header */}
        <motion.div 
          className="text-center mb-8"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-5xl font-bold text-white mb-3">
            Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 text-glow-cyan">NorthStar</span>
          </h1>
          <p className="text-lg text-gray-400">
            Let&apos;s personalize your financial journey in just a few steps
          </p>
        </motion.div>

        {/* Progress Bar */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-cyan-400">Step {step} of {totalSteps}</span>
            <span className="text-sm text-gray-500 mono-numbers">{Math.round(progress)}% complete</span>
          </div>
          <div className="w-full bg-gray-900 rounded-full h-3 border border-gray-800 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 glow-cyan-strong relative"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 animate-pulse" />
            </motion.div>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-2">
            <Card glow>
              <CardHeader>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <CardTitle className="text-2xl text-cyan-400">
                      {step === 1 && "Let's start with your age"}
                      {step === 2 && "Where are you located?"}
                      {step === 3 && "Tell us about your income"}
                      {step === 4 && "Customize your allocation"}
                    </CardTitle>
                    <p className="text-sm text-gray-400 mt-2">
                      {step === 1 && "This helps us understand your investment timeline"}
                      {step === 2 && "We'll adjust recommendations based on cost of living"}
                      {step === 3 && "This determines your investment and budget capacity"}
                      {step === 4 && "Adjust the suggested split between investing and budgeting"}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </CardHeader>
              <CardContent>
                <AnimatePresence mode="wait">
                  {/* Step 1: Age */}
                  {step === 1 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -50 }}
                      transition={{ duration: 0.4 }}
                      className="space-y-6"
                    >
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
                        <p className="mt-3 text-sm text-gray-500">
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
                        <p className="mt-3 text-sm text-gray-500">
                          This includes children or others who rely on your income
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 2: Location */}
                  {step === 2 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -50 }}
                      transition={{ duration: 0.4 }}
                      className="space-y-6"
                    >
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
                        <p className="mt-3 text-sm text-gray-500">
                          We use this to account for regional cost of living differences
                        </p>
                      </div>

                      {/* Optional: Debt Status */}
                      <motion.div
                        whileHover={{ scale: 1.01 }}
                        className="bg-gradient-to-r from-red-500/5 to-orange-500/5 border border-red-500/20 rounded-lg p-4"
                      >
                        <label className="flex items-center space-x-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.hasDebt}
                            onChange={(e) => updateField('hasDebt', e.target.checked)}
                            className="w-5 h-5 text-cyan-500 bg-gray-900 border-gray-700 rounded focus:ring-cyan-500 focus:ring-offset-gray-900"
                          />
                          <div>
                            <div className="text-sm font-medium text-gray-200">
                              I have high-interest debt
                            </div>
                            <div className="text-xs text-gray-500">
                              Credit cards, personal loans, etc. (not mortgage)
                            </div>
                          </div>
                        </label>
                      </motion.div>
                    </motion.div>
                  )}

                  {/* Step 3: Income */}
                  {step === 3 && (
                    <motion.div
                      key="step3"
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -50 }}
                      transition={{ duration: 0.4 }}
                      className="space-y-6"
                    >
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
                        <p className="mt-3 text-sm text-gray-500">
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
                        <p className="mt-3 text-sm text-gray-500">
                          More stable income allows for higher investment allocation
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 4: Customize Allocation */}
                  {step === 4 && suggestion && (
                    <motion.div
                      key="step4"
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -50 }}
                      transition={{ duration: 0.4 }}
                      className="space-y-8"
                    >
                      {/* Info Banner */}
                      <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-lg p-4">
                        <div className="flex items-start">
                          <svg className="w-5 h-5 text-cyan-400 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                          </svg>
                          <div>
                            <p className="text-sm font-medium text-cyan-300">
                              Our suggested allocation is based on your profile
                            </p>
                            <p className="text-sm text-gray-400 mt-1">
                              Feel free to adjust it to match your comfort level and goals. You can always change this later.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Investment Slider */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-semibold text-gray-200">
                            Monthly Investment
                          </label>
                          <span className="text-sm text-cyan-400 mono-numbers">
                            {displaySuggestion?.suggestedInvestPct.toFixed(0)}% of income
                          </span>
                        </div>
                        
                        <div className="relative">
                          <input
                            type="range"
                            min="5"
                            max="50"
                            step="1"
                            value={displaySuggestion?.suggestedInvestPct || suggestion.suggestedInvestPct}
                            onChange={(e) => handleInvestmentSliderChange(parseFloat(e.target.value))}
                            className="w-full cursor-pointer relative z-10"
                            style={{
                              '--range-progress': `${((displaySuggestion?.suggestedInvestPct || suggestion.suggestedInvestPct) - 5) / 45 * 100}%`
                            } as React.CSSProperties}
                          />
                          <div className="flex justify-between text-xs text-gray-600 mt-2 mono-numbers">
                            <span>5%</span>
                            <span>25%</span>
                            <span>50%</span>
                          </div>
                        </div>

                        <motion.div 
                          className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border-2 border-blue-500/30 rounded-lg p-6 relative overflow-hidden"
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl" />
                          <div className="text-center relative z-10">
                            <div className="text-sm font-medium text-blue-300 mb-2">You&apos;ll invest</div>
                            <div className="text-5xl font-bold text-blue-400 mono-numbers">
                              {formatCurrency(displaySuggestion?.suggestedInvestAmount || 0)}
                            </div>
                            <div className="text-sm text-blue-500 mt-2">per month</div>
                          </div>
                        </motion.div>
                      </div>

                      {/* Budget Display */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-semibold text-gray-200">
                            Monthly Budget
                          </label>
                          <span className="text-sm text-cyan-400 mono-numbers">
                            {displaySuggestion?.suggestedBudgetPct.toFixed(0)}% of income
                          </span>
                        </div>

                        <motion.div 
                          className="bg-gradient-to-br from-cyan-500/10 to-blue-500/5 border-2 border-cyan-500/30 rounded-lg p-6 glow-cyan relative overflow-hidden"
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl" />
                          <div className="text-center relative z-10">
                            <div className="text-sm font-medium text-cyan-300 mb-2">You&apos;ll have for expenses</div>
                            <div className="text-5xl font-bold text-cyan-400 mono-numbers text-glow-cyan">
                              {formatCurrency(displaySuggestion?.suggestedBudgetAmount || 0)}
                            </div>
                            <div className="text-sm text-cyan-500 mt-2">per month</div>
                          </div>
                        </motion.div>
                      </div>

                      {/* Quick Presets */}
                      <div className="space-y-3">
                        <label className="text-sm font-semibold text-gray-200">Quick Presets</label>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { label: 'Conservative', percent: 15 },
                            { label: 'Balanced', percent: 25 },
                            { label: 'Aggressive', percent: 35 }
                          ].map((preset) => {
                            const isSelected = selectedPreset === preset.label;
                            return (
                              <motion.button
                                key={preset.label}
                                type="button"
                                onClick={() => handleInvestmentSliderChange(preset.percent, preset.label)}
                                className={`px-4 py-3 text-sm border-2 rounded-lg transition-all ${
                                  isSelected
                                    ? 'bg-cyan-500/20 border-cyan-400 glow-cyan'
                                    : 'bg-gray-900/50 border-cyan-500/30 hover:border-cyan-400 hover:bg-cyan-500/10'
                                }`}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                              >
                                <div className={`font-semibold ${isSelected ? 'text-cyan-300' : 'text-gray-200'}`}>
                                  {preset.label}
                                </div>
                                <div className="text-xs text-cyan-400 mono-numbers">{preset.percent}% invest</div>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Reset to suggested */}
                      {adjustedSuggestion && (
                        <div className="text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setAdjustedSuggestion(null);
                              setSelectedPreset(null);
                            }}
                            className="text-sm text-cyan-400 hover:text-cyan-300 underline transition-colors"
                          >
                            Reset to our suggested allocation
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Navigation Buttons */}
                <motion.div 
                  className="flex items-center justify-between mt-8 pt-6 border-t border-gray-800"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <div>
                    {step > 1 && (
                      <Button variant="outline" onClick={handleBack}>
                        ← Back
                      </Button>
                    )}
                  </div>
                  <div className="flex items-center space-x-3">
                    {step < totalSteps ? (
                      <Button 
                        onClick={handleNext}
                        disabled={step === 3 && !suggestion}
                        glow
                      >
                        Next Step →
                      </Button>
                    ) : (
                      <Button
                        onClick={handleComplete}
                        disabled={!suggestion}
                        glow
                      >
                        Continue to Dashboard →
                      </Button>
                    )}
                  </div>
                </motion.div>
              </CardContent>
            </Card>
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-1">
            <ResultsPanel suggestion={displaySuggestion} isAdjusted={!!adjustedSuggestion} />
          </div>
        </div>

        {/* Footer Disclaimer */}
        <motion.div 
          className="mt-8 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-xs text-gray-600">
            NorthStar is an educational tool. This is not financial advice. 
            Consult a licensed advisor for personalized recommendations.
          </p>
        </motion.div>
      </div>

      {/* AI Chat Assistant */}
      <OnboardChatAssistant 
        isOpen={chatOpen} 
        onClose={() => setChatOpen(false)} 
        userContext={{
          age: formData.age,
          zipcode: formData.zipcode,
          monthlyIncome: formData.monthlyIncome,
          incomeStability: formData.incomeStability,
          dependents: formData.dependents,
          hasDebt: formData.hasDebt,
          currentStep: step,
        }}
      />
      
      {/* Floating Chat Button */}
      {!chatOpen && <OnboardChatButton onClick={() => setChatOpen(true)} />}
    </div>
  );
}
