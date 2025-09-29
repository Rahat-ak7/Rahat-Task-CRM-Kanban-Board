// src/types/index.ts (updated)
export interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  teamMemberIds?: string[]; // For team collaboration
}

export interface Column {
  id: string;
  title: string;
  projectId: string;
  order: number;
  createdAt: string;
}

export interface Card {
  id: string;
  title: string;
  description?: string;
  priority: 'Low' | 'Medium' | 'High';
  columnId: string;
  projectId: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  assigneeId?: string; // Team member assignment
  order: number; // For sorting within columns
}

export interface CardHistory {
  id: string;
  cardId: string;
  fromColumn: string;
  toColumn: string;
  timestamp: string;
  userId: string;
  fromColumnTitle?: string;
  toColumnTitle?: string;
  userName?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: string;
}

// Filter types
export interface BoardFilters {
  priority?: 'Low' | 'Medium' | 'High';
  assigneeId?: string;
  searchTerm?: string;
}

export interface SortOption {
  field: 'priority' | 'createdAt' | 'title';
  direction: 'asc' | 'desc';
}

// Undo functionality
export interface UndoAction {
  id: string;
  type: 'delete-card' | 'delete-column' | 'move-card';
  data: any;
  timestamp: number;
}