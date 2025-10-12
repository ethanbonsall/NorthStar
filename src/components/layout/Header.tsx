'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Calendar } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

interface HeaderProps {
  currentPage?: string;
  selectedPeriod?: string;
  onPeriodChange?: (period: string) => void;
}

export function Header({ currentPage, selectedPeriod, onPeriodChange }: HeaderProps = {}) {
  const pathname = usePathname();
  const { resetDemo, profile } = useAuth();
  
  const navItems = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/budgeting', label: 'Budgeting' },
    { href: '/investing', label: 'Investing' },
  ];

  return (
    <header className="bg-[#0a0a0a] border-b border-gray-800 sticky top-0 z-50 backdrop-blur-sm bg-opacity-90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <motion.div 
            className="flex items-center space-x-4"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Link href="/dashboard">
              <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 cursor-pointer">
                NorthStar
              </h1>
            </Link>
            <nav className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                    pathname === item.href
                      ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 glow-cyan'
                      : 'text-gray-400 hover:text-cyan-400 hover:bg-gray-800'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </motion.div>
          <motion.div 
            className="flex items-center space-x-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            {/* Month Selector for Budgeting Page */}
            {currentPage === 'budgeting' && selectedPeriod && onPeriodChange && (
              <div className="flex items-center gap-2 bg-gray-800 px-3 py-1.5 rounded-lg border border-gray-700">
                <Calendar className="w-4 h-4 text-gray-400" />
                <input
                  type="month"
                  value={selectedPeriod}
                  onChange={(e) => onPeriodChange(e.target.value)}
                  className="bg-transparent text-gray-300 text-sm font-medium focus:outline-none cursor-pointer"
                />
              </div>
            )}
            <Button 
              variant="outline" 
              size="sm"
              onClick={resetDemo}
              className="text-gray-400 hover:text-white"
            >
              Reset Demo
            </Button>
            {profile && (
              <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center border border-cyan-500/30">
                <span className="text-white text-sm font-semibold">
                  {profile.age.toString().charAt(0)}
                </span>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </header>
  );
}

