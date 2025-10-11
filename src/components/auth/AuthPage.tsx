'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LoginForm } from './LoginForm';
import { SignupForm } from './SignupForm';
import { Questionnaire } from '../questionnaire/Questionnaire';

export function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);

  const toggleMode = () => {
    setIsLogin(!isLogin);
  };

  const handleSignupSuccess = () => {
    setShowQuestionnaire(true);
  };

  if (showQuestionnaire) {
    return <Questionnaire />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md"
      >
        <AnimatePresence mode="wait">
          {isLogin ? (
            <motion.div
              key="login"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              <LoginForm onToggleMode={toggleMode} />
            </motion.div>
          ) : (
            <motion.div
              key="signup"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <SignupForm onToggleMode={toggleMode} onSignupSuccess={handleSignupSuccess} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

