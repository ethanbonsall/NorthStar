'use client';

import { DollarSign } from 'lucide-react';
import { UpcomingEvent } from '@/types';

interface UpcomingEventsCarouselProps {
  events: UpcomingEvent[];
}

export function UpcomingEventsCarousel({ events }: UpcomingEventsCarouselProps) {

  if (events.length === 0) {
    return (
      <div className="bg-[#0a0a0a] border border-cyan-500/20 rounded-lg p-12 glow-cyan">
        <div className="text-center text-gray-400">
          <div className="w-16 h-16 bg-gray-800/50 border border-gray-700 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-3xl">📅</span>
          </div>
          <p className="font-medium text-white">All Clear!</p>
          <p className="text-sm mt-1">No upcoming subscriptions or payments in next 30 days</p>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(Math.abs(amount));
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays < 7) return `in ${diffDays} days`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="bg-[#0a0a0a] border border-cyan-500/20 rounded-lg p-4 glow-cyan h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-cyan-400">Upcoming Transactions</h3>
        <span className="text-sm text-gray-400">{events.length} transactions</span>
      </div>

      <div className="space-y-3 flex-1 overflow-y-auto pr-2">
        {events.map((event) => {
          const isIncome = event.type === 'income';
          const borderColor = isIncome ? 'border-green-500/30' : 'border-red-500/30';
          const bgColor = isIncome ? 'bg-green-500/5' : 'bg-red-500/5';

          return (
            <div
              key={event.id}
              className={`border-2 ${borderColor} ${bgColor} rounded-lg p-3 cursor-pointer hover:border-opacity-50 transition-all`}
            >
              <div className="flex items-center gap-3">
                {/* Icon/Logo */}
                <div className="flex-shrink-0">
                  {event.merchantLogo ? (
                    <img
                      src={event.merchantLogo}
                      alt={event.title}
                      className="w-10 h-10 rounded-lg object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                  ) : null}
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    isIncome ? 'bg-green-500/20 border border-green-500/30' : 'bg-red-500/20 border border-red-500/30'
                  } ${event.merchantLogo ? 'hidden' : ''}`}>
                    <DollarSign className={`w-5 h-5 ${
                      isIncome ? 'text-green-400' : 'text-red-400'
                    }`} />
                  </div>
                </div>

                {/* Title and Category */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-white text-sm mb-1 truncate">{event.title}</h4>
                  <div className="flex items-center gap-2 flex-wrap">
                    {event.category && (
                      <span className="text-xs bg-gray-800 px-2 py-0.5 rounded-full text-gray-300 border border-gray-700">
                        {event.category}
                      </span>
                    )}
                    {event.isRecurring && (
                      <span className="text-xs bg-gray-800 px-2 py-0.5 rounded-full text-gray-400 border border-gray-700">
                        Recurring
                      </span>
                    )}
                    {event.status === 'confirmed' && (
                      <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/30">
                        Confirmed
                      </span>
                    )}
                  </div>
                </div>

                {/* Amount and Date */}
                <div className="text-right flex-shrink-0">
                  <div className={`text-lg font-bold mono-numbers ${
                    isIncome ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {isIncome ? '+' : '-'}{formatCurrency(event.amount)}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{formatDate(event.date)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

