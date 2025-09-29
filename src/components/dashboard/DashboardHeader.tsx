// src/components/dashboard/DashboardHeader.tsx
'use client';

import { signOut } from 'next-auth/react';
import { User } from '@/types';
import { LogOut, KanbanSquare, User as UserIcon } from 'lucide-react';

interface DashboardHeaderProps {
  user?: User | null;
}

export default function DashboardHeader({ user }: DashboardHeaderProps) {
    if (!user) return null; // safety guard
  return (
    <header className="bg-white shadow-sm ">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <KanbanSquare className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-gray-900">CRM Kanban</h1>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-gray-700">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name || 'User'}
                  className="w-8 h-8 rounded-full"
                />
              ) : (
                <UserIcon className="w-6 h-6" />
              )}
              <span className="hidden sm:block">{user.name}</span>
            </div>
            
            <button
              onClick={() => signOut({ callbackUrl: '/auth/signin' })}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors duration-200 p-2 rounded-lg hover:bg-gray-100"
              title="Sign out"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:block">Sign out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}