// src/app/dashboard/projects/[id]/page.tsx
'use client';

import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { Project } from '@/types';
import { projectStorage } from '@/lib/storage';
import EnhancedKanbanBoard from '@/components/kanban/EnhancedKanbanBoard';
import { Loader2 } from 'lucide-react';

export default function ProjectBoardPage() {
  const params = useParams();
  const { data: session, status } = useSession();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const projectId = params.id as string;

  // Simple authentication check
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600">Please sign in to access this page</p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (status === 'authenticated' && projectId) {
      loadProject();
    }
  }, [status, projectId]);

  const loadProject = () => {
    try {
      const projects = projectStorage.getProjects();
      const foundProject = projects.find(p => p.id === projectId);
      
      if (!foundProject) {
        setError('Project not found');
        return;
      }

      setProject(foundProject);
    } catch (err) {
      setError('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Error</h1>
          <p className="text-gray-600">{error || 'Project not found'}</p>
        </div>
      </div>
    );
  }

  return <EnhancedKanbanBoard project={project} />;
}