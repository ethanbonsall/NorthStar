import { UpcomingEvent } from '@/types';

export function generateMockUpcomingEvents(): UpcomingEvent[] {
  const today = new Date();
  
  return [
    {
      id: 'evt_001',
      type: 'subscription',
      title: 'Netflix Premium',
      amount: -15.99,
      date: new Date(today.getFullYear(), today.getMonth(), 15).toISOString().split('T')[0],
      category: 'Entertainment',
      status: 'pending',
      merchantLogo: 'https://logo.clearbit.com/netflix.com',
      isRecurring: true,
      nextOccurrence: new Date(today.getFullYear(), today.getMonth() + 1, 15).toISOString().split('T')[0],
    },
    {
      id: 'evt_002',
      type: 'income',
      title: 'Paycheck - Tech Corp',
      amount: 2750,
      date: new Date(today.getFullYear(), today.getMonth(), 16).toISOString().split('T')[0],
      status: 'confirmed',
      isRecurring: true,
      nextOccurrence: new Date(today.getFullYear(), today.getMonth() + 1, 1).toISOString().split('T')[0],
    },
    {
      id: 'evt_003',
      type: 'subscription',
      title: 'Spotify Premium',
      amount: -9.99,
      date: new Date(today.getFullYear(), today.getMonth(), 18).toISOString().split('T')[0],
      category: 'Entertainment',
      status: 'pending',
      merchantLogo: 'https://logo.clearbit.com/spotify.com',
      isRecurring: true,
      nextOccurrence: new Date(today.getFullYear(), today.getMonth() + 1, 18).toISOString().split('T')[0],
    },
    {
      id: 'evt_004',
      type: 'subscription',
      title: 'Planet Fitness',
      amount: -45.00,
      date: new Date(today.getFullYear(), today.getMonth(), 20).toISOString().split('T')[0],
      category: 'Fitness',
      status: 'pending',
      isRecurring: true,
      nextOccurrence: new Date(today.getFullYear(), today.getMonth() + 1, 20).toISOString().split('T')[0],
    },
    {
      id: 'evt_005',
      type: 'subscription',
      title: 'Apple iCloud Storage',
      amount: -2.99,
      date: new Date(today.getFullYear(), today.getMonth(), 22).toISOString().split('T')[0],
      category: 'Utilities',
      status: 'pending',
      merchantLogo: 'https://logo.clearbit.com/apple.com',
      isRecurring: true,
      nextOccurrence: new Date(today.getFullYear(), today.getMonth() + 1, 22).toISOString().split('T')[0],
    },
    {
      id: 'evt_006',
      type: 'subscription',
      title: 'Amazon Prime',
      amount: -14.99,
      date: new Date(today.getFullYear(), today.getMonth(), 25).toISOString().split('T')[0],
      category: 'Shopping',
      status: 'pending',
      merchantLogo: 'https://logo.clearbit.com/amazon.com',
      isRecurring: true,
      nextOccurrence: new Date(today.getFullYear(), today.getMonth() + 1, 25).toISOString().split('T')[0],
    },
    {
      id: 'evt_007',
      type: 'income',
      title: 'Freelance Payment',
      amount: 500,
      date: new Date(today.getFullYear(), today.getMonth(), 28).toISOString().split('T')[0],
      status: 'pending',
      isRecurring: false,
    },
  ].filter(event => {
    // Only show events in the next 30 days
    const eventDate = new Date(event.date);
    const daysDiff = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysDiff >= 0 && daysDiff <= 30;
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

