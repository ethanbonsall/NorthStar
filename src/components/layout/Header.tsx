'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

export function Header() {
  const pathname = usePathname();
  const { resetDemo } = useAuth();
  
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
            <Button 
              variant="outline" 
              size="sm"
              onClick={resetDemo}
              className="text-gray-400 hover:text-white"
            >
              Reset Demo
            </Button>
          </motion.div>
        </div>
      </div>
    </header>
  );
}

