// src/app/dashboard/layout.tsx (updated)
'use client';

import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import { DragDropProvider } from '@/contexts/DragDropContext';
import { User } from '@/types';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session, isLoading } = useProtectedRoute();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <DragDropProvider>
      <div className="min-h-screen bg-gray-50">
        <DashboardHeader user={session.user as User} />
        <main className="container mx-auto px-4 py-8">
          {children}
        </main>
      </div>
    </DragDropProvider>
  );
}