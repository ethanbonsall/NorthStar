'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface BankConnectFlowProps {
  onComplete: () => void;
}

const MOCK_BANKS = [
  { id: 'chase', name: 'Chase Bank', logo: '🏦' },
  { id: 'bofa', name: 'Bank of America', logo: '🏛️' },
  { id: 'wells', name: 'Wells Fargo', logo: '🐴' },
  { id: 'citi', name: 'Citibank', logo: '🏢' },
  { id: 'capital', name: 'Capital One', logo: '💳' },
];

export function BankConnectFlow({ onComplete }: BankConnectFlowProps) {
  const [step, setStep] = useState<'intro' | 'select' | 'auth' | 'loading' | 'success'>('intro');
  const [selectedBank, setSelectedBank] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleBankSelect = (bankId: string) => {
    setSelectedBank(bankId);
    setStep('auth');
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('loading');
    
    // Simulate API call
    setTimeout(() => {
      setStep('success');
    }, 2000);
  };

  const handleComplete = () => {
    onComplete();
  };

  if (step === 'intro') {
    return (
      <div className="min-h-screen bg-black grid-background flex items-center justify-center p-4 relative overflow-hidden">
        {/* Ambient effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl w-full relative z-10"
        >
          <Card className="max-w-2xl w-full" glow>
            <CardHeader>
              <motion.div 
                className="flex items-center justify-center mb-6"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center glow-cyan-strong">
                  <span className="text-4xl">🏦</span>
                </div>
              </motion.div>
              <CardTitle className="text-center text-3xl text-cyan-400">Connect Your Bank Account</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <p className="text-center text-gray-300 text-lg">
                  To provide you with personalized insights and track your spending, we need to connect to your bank account.
                </p>
                
                <motion.div 
                  className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-lg p-5"
                  whileHover={{ scale: 1.02 }}
                >
                  <h4 className="font-semibold text-cyan-300 mb-3 flex items-center">
                    <span className="text-xl mr-2">🔒</span>
                    Your data is secure
                  </h4>
                  <ul className="text-sm text-gray-300 space-y-2">
                    <li className="flex items-center">
                      <span className="text-cyan-400 mr-2">•</span>
                      Bank-level 256-bit encryption
                    </li>
                    <li className="flex items-center">
                      <span className="text-cyan-400 mr-2">•</span>
                      Read-only access to your accounts
                    </li>
                    <li className="flex items-center">
                      <span className="text-cyan-400 mr-2">•</span>
                      Never store your credentials
                    </li>
                    <li className="flex items-center">
                      <span className="text-cyan-400 mr-2">•</span>
                      Disconnect anytime
                    </li>
                  </ul>
                </motion.div>

                <motion.div 
                  className="bg-gradient-to-r from-gray-800/30 to-gray-900/30 border border-gray-700 rounded-lg p-5"
                  whileHover={{ scale: 1.02 }}
                >
                  <h4 className="font-semibold text-white mb-3">What we&apos;ll access:</h4>
                  <ul className="text-sm text-gray-300 space-y-2">
                    <li className="flex items-center">
                      <span className="text-green-400 mr-2">✓</span>
                      Account balances
                    </li>
                    <li className="flex items-center">
                      <span className="text-green-400 mr-2">✓</span>
                      Transaction history (last 90 days)
                    </li>
                    <li className="flex items-center">
                      <span className="text-green-400 mr-2">✓</span>
                      Account types and details
                    </li>
                  </ul>
                </motion.div>

                <Button 
                  onClick={() => setStep('select')} 
                  className="w-full py-6 text-lg"
                  glow
                >
                  Continue to Connect Bank →
                </Button>

                <p className="text-xs text-center text-gray-600">
                  This is a demo environment. No real bank data will be accessed.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (step === 'select') {
    return (
      <div className="min-h-screen bg-black grid-background flex items-center justify-center p-4 relative overflow-hidden">
        {/* Ambient effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl w-full relative z-10"
        >
          <Card className="max-w-2xl w-full" glow>
            <CardHeader>
              <CardTitle className="text-center text-3xl text-cyan-400">Select Your Bank</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {MOCK_BANKS.map((bank, index) => (
                  <motion.button
                    key={bank.id}
                    onClick={() => handleBankSelect(bank.id)}
                    className="w-full flex items-center p-5 border-2 border-gray-700 bg-gray-900/30 rounded-lg hover:border-cyan-500 hover:bg-cyan-500/10 transition-all group"
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span className="text-5xl mr-4">{bank.logo}</span>
                    <span className="text-lg font-semibold text-white">{bank.name}</span>
                    <span className="ml-auto text-cyan-400 text-xl group-hover:translate-x-2 transition-transform">→</span>
                  </motion.button>
                ))}
                
                <Button
                  variant="ghost"
                  onClick={() => setStep('intro')}
                  className="w-full mt-6"
                >
                  ← Back
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (step === 'auth') {
    const bank = MOCK_BANKS.find(b => b.id === selectedBank);
    
    return (
      <div className="min-h-screen bg-black grid-background flex items-center justify-center p-4 relative overflow-hidden">
        {/* Ambient effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full relative z-10"
        >
          <Card className="max-w-md w-full" glow>
            <CardHeader>
              <motion.div 
                className="flex items-center justify-center mb-4"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <span className="text-6xl">{bank?.logo}</span>
              </motion.div>
              <CardTitle className="text-center text-2xl text-cyan-400">Sign in to {bank?.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAuth} className="space-y-6">
                <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-lg p-4 mb-6">
                  <p className="text-sm text-amber-300">
                    🎭 This is a demo. Use any credentials to continue.
                  </p>
                </div>

                <Input
                  label="Username or Email"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  required
                />

                <Input
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                />

                <Button type="submit" className="w-full py-3" glow>
                  Sign In →
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setStep('select')}
                  className="w-full"
                >
                  ← Choose Different Bank
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (step === 'loading') {
    return (
      <div className="min-h-screen bg-black grid-background flex items-center justify-center p-4 relative overflow-hidden">
        {/* Ambient effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] animate-pulse" />
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="max-w-md w-full relative z-10"
        >
          <Card className="max-w-md w-full" glow>
            <CardContent className="py-16">
              <div className="flex flex-col items-center space-y-6">
                <motion.div 
                  className="w-20 h-20 border-4 border-cyan-500 border-t-transparent rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                <h3 className="text-2xl font-bold text-cyan-400">Connecting to your bank...</h3>
                <p className="text-gray-400 text-center">
                  Please wait while we securely connect to your account
                </p>
                <motion.div 
                  className="flex space-x-2"
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <div className="w-2 h-2 bg-cyan-400 rounded-full" />
                  <div className="w-2 h-2 bg-cyan-400 rounded-full" />
                  <div className="w-2 h-2 bg-cyan-400 rounded-full" />
                </motion.div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (step === 'success') {
    const bank = MOCK_BANKS.find(b => b.id === selectedBank);
    
    return (
      <div className="min-h-screen bg-black grid-background flex items-center justify-center p-4 relative overflow-hidden">
        {/* Ambient effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, type: "spring" }}
          className="max-w-md w-full relative z-10"
        >
          <Card className="max-w-md w-full" glow>
            <CardContent className="py-16">
              <div className="flex flex-col items-center space-y-6">
                <motion.div 
                  className="w-24 h-24 bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-4 border-green-500 rounded-full flex items-center justify-center glow-green"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ duration: 0.8, type: "spring" }}
                >
                  <span className="text-5xl">✓</span>
                </motion.div>
                <motion.h3 
                  className="text-3xl font-bold text-green-400"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  Connected Successfully!
                </motion.h3>
                <p className="text-gray-300 text-center">
                  Your {bank?.name} account has been connected
                </p>
                
                <motion.div 
                  className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-lg p-5 w-full"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <div className="space-y-3 text-sm text-green-300">
                    <motion.div 
                      className="flex items-center"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 }}
                    >
                      <span className="text-green-400 mr-2">✓</span>
                      <span>Found 2 checking accounts</span>
                    </motion.div>
                    <motion.div 
                      className="flex items-center"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7 }}
                    >
                      <span className="text-green-400 mr-2">✓</span>
                      <span>Imported 847 transactions</span>
                    </motion.div>
                    <motion.div 
                      className="flex items-center"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 }}
                    >
                      <span className="text-green-400 mr-2">✓</span>
                      <span>Categorized expenses</span>
                    </motion.div>
                  </div>
                </motion.div>

                <Button 
                  onClick={handleComplete} 
                  className="w-full py-4 text-lg"
                  glow
                >
                  Go to Dashboard →
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return null;
}
