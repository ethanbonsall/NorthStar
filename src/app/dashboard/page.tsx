'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { Header } from '@/components/layout/Header';
import { Loading } from '@/components/ui/Loading';

export default function DashboardPage() {
  const router = useRouter();
  const { isOnboarded, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isOnboarded) {
      router.push('/onboard');
    }
  }, [isOnboarded, isLoading, router]);

  if (isLoading) {
    return <Loading />;
  }

  if (!isOnboarded) {
    return <Loading text="Redirecting to onboarding..." />;
  }

  return (
    <>
      <Header />
      <Dashboard />
    </>
  );
}

