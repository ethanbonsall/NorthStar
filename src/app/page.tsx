'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Loading } from '@/components/ui/Loading';

export default function Home() {
  const router = useRouter();
  const { isOnboarded, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      if (isOnboarded) {
        router.push('/dashboard');
      } else {
        router.push('/onboard');
      }
    }
  }, [isOnboarded, isLoading, router]);

  return <Loading text="Loading NorthStar..." />;
}
