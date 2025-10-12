'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { OnboardWizard } from '@/components/onboard/OnboardWizard';
import { Loading } from '@/components/ui/Loading';

export default function OnboardPage() {
  const router = useRouter();
  const { isOnboarded, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isOnboarded) {
      router.push('/dashboard');
    }
  }, [isOnboarded, isLoading, router]);

  if (isLoading) {
    return <Loading />;
  }

  if (isOnboarded) {
    return <Loading text="Redirecting to dashboard..." />;
  }

  return <OnboardWizard />;
}

