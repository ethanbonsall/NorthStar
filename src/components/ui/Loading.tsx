import React from 'react';

interface LoadingProps {
  text?: string;
}

export function Loading({ text = 'Loading...' }: LoadingProps) {
  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00d9ff] mx-auto mb-4 glow-cyan"></div>
        <p className="text-gray-400">{text}</p>
      </div>
    </div>
  );
}

export function LoadingSpinner({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#00d9ff] glow-cyan"></div>
    </div>
  );
}

