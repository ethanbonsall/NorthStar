'use client';

import { DollarSign } from 'lucide-react';
import { UpcomingEvent } from '@/types';

interface UpcomingEventsCarouselProps {
  events: UpcomingEvent[];
}

export function UpcomingEventsCarousel({ events }: UpcomingEventsCarouselProps) {

  if (events.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12">
        <div className="text-center text-gray-500">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-3xl">📅</span>
          </div>
          <p className="font-medium">All Clear!</p>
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
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Upcoming Events</h3>
        <span className="text-sm text-gray-500">{events.length} events</span>
      </div>

      <div className="space-y-3 max-h-[580px] overflow-y-auto pr-2">
        {events.map((event) => {
          const isIncome = event.type === 'income';
          const borderColor = isIncome ? 'border-green-200' : 'border-red-200';
          const bgColor = isIncome ? 'bg-green-50' : 'bg-red-50';

          return (
            <div
              key={event.id}
              className={`border-2 ${borderColor} ${bgColor} rounded-lg p-3 cursor-pointer hover:shadow-md transition-shadow`}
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
                    isIncome ? 'bg-green-100' : 'bg-red-100'
                  } ${event.merchantLogo ? 'hidden' : ''}`}>
                    <DollarSign className={`w-5 h-5 ${
                      isIncome ? 'text-green-600' : 'text-red-600'
                    }`} />
                  </div>
                </div>

                {/* Title and Category */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-gray-900 text-sm mb-1 truncate">{event.title}</h4>
                  <div className="flex items-center gap-2 flex-wrap">
                    {event.category && (
                      <span className="text-xs bg-white px-2 py-0.5 rounded-full text-gray-600 border border-gray-200">
                        {event.category}
                      </span>
                    )}
                    {event.isRecurring && (
                      <span className="text-xs bg-white px-2 py-0.5 rounded-full text-gray-500 border border-gray-200">
                        Recurring
                      </span>
                    )}
                    {event.status === 'confirmed' && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                        Confirmed
                      </span>
                    )}
                  </div>
                </div>

                {/* Amount and Date */}
                <div className="text-right flex-shrink-0">
                  <div className={`text-lg font-bold ${
                    isIncome ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {isIncome ? '+' : '-'}{formatCurrency(event.amount)}
                  </div>
                  <p className="text-xs text-gray-600 mt-0.5">{formatDate(event.date)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

