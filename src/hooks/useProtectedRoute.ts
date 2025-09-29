// src/hooks/useProtectedRoute.ts
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function useProtectedRoute() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  if (status === 'loading') {
    return { session: null, isLoading: true };
  }

  if (status === 'authenticated') {
    return { session, isLoading: false };
  }

  return { session: null, isLoading: false };
}