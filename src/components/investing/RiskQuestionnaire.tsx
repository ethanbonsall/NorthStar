'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { RISK_QUESTIONS } from '@/lib/investing';
import { RiskAnswer } from '@/types/investing';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';

interface RiskQuestionnaireProps {
  onComplete: (answers: RiskAnswer[]) => void;
  initialAnswers?: RiskAnswer[];
  onBack?: () => void;
}

export function RiskQuestionnaire({ onComplete, initialAnswers, onBack }: RiskQuestionnaireProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<RiskAnswer[]>(initialAnswers || []);
  const [showExplanation, setShowExplanation] = useState(false);

  const currentQuestion = RISK_QUESTIONS[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === RISK_QUESTIONS.length - 1;
  const isFirstQuestion = currentQuestionIndex === 0;
  const currentAnswer = answers.find(a => a.questionId === currentQuestion.id);
  const canProceed = !!currentAnswer;

  const handleAnswer = (value: number, label: string) => {
    const newAnswer: RiskAnswer = {
      questionId: currentQuestion.id,
      value,
      label
    };

    setAnswers(prev => {
      const existing = prev.filter(a => a.questionId !== currentQuestion.id);
      return [...existing, newAnswer];
    });
  };

  const handleNext = () => {
    if (isLastQuestion) {
      onComplete(answers);
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
      setShowExplanation(false);
    }
  };

  const handlePrevious = () => {
    if (isFirstQuestion && onBack) {
      onBack();
    } else if (!isFirstQuestion) {
      setCurrentQuestionIndex(prev => prev - 1);
      setShowExplanation(false);
    }
  };

  const progress = ((currentQuestionIndex + 1) / RISK_QUESTIONS.length) * 100;

  return (
    <div className="min-h-screen bg-black grid-background py-12">
      <div className="max-w-3xl mx-auto px-4">
        {/* Progress Bar */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-medium text-gray-300">
              Question {currentQuestionIndex + 1} of {RISK_QUESTIONS.length}
            </span>
            <span className="text-sm text-gray-500 mono-numbers">
              {Math.round(progress)}% Complete
            </span>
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

        {/* Question Card */}
        <Card className="p-8 mb-6" glow>
          <motion.div 
            className="mb-6"
            key={currentQuestionIndex}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-start justify-between mb-4">
              <h2 className="text-2xl font-bold text-white flex-1">
                {currentQuestion.text}
              </h2>
              <motion.button
                onClick={() => setShowExplanation(!showExplanation)}
                className="ml-4 text-cyan-400 hover:text-cyan-300 transition-colors"
                aria-label="Show explanation"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Info className="w-5 h-5" />
              </motion.button>
            </div>

            {showExplanation && (
              <motion.div 
                className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-lg p-4 mb-4"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <p className="text-sm text-cyan-200">{currentQuestion.explanation}</p>
              </motion.div>
            )}
          </motion.div>

          {/* Options */}
          <div className="space-y-3" role="radiogroup" aria-labelledby="question-text">
            {currentQuestion.options.map((option, index) => {
              const isSelected = currentAnswer?.value === option.value;
              
              return (
                <motion.button
                  key={option.value}
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleAnswer(option.value, option.label)}
                  className={`
                    w-full text-left p-4 rounded-lg border-2 transition-all
                    ${isSelected
                      ? 'border-cyan-500 bg-cyan-500/10 glow-cyan'
                      : 'border-gray-700 hover:border-cyan-500/50 hover:bg-gray-800/50'
                    }
                  `}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center">
                    <div className={`
                      w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center
                      ${isSelected ? 'border-cyan-400' : 'border-gray-600'}
                    `}>
                      {isSelected && (
                        <motion.div 
                          className="w-3 h-3 rounded-full bg-cyan-400"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                        />
                      )}
                    </div>
                    <span className={`font-medium ${isSelected ? 'text-cyan-300' : 'text-gray-300'}`}>
                      {option.label}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </Card>

        {/* Navigation */}
        <motion.div 
          className="flex justify-between items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Button
            variant="outline"
            onClick={handlePrevious}
            className="flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            {isFirstQuestion ? 'Back' : 'Previous'}
          </Button>

          <Button
            onClick={handleNext}
            disabled={!canProceed}
            className="flex items-center gap-2"
            glow
          >
            {isLastQuestion ? 'Complete' : 'Next'}
            {!isLastQuestion && <ChevronRight className="w-4 h-4" />}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
