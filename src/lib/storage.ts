// src/lib/storage.ts (updated)
import { Project, Column, Card, CardHistory, UndoAction, TeamMember,User } from '@/types';
import { teamMembers } from '@/data/teamMembers';

const STORAGE_KEYS = {
  PROJECTS: 'crm-kanban-projects',
  COLUMNS: 'crm-kanban-columns',
  CARDS: 'crm-kanban-cards',
  CARD_HISTORY: 'crm-kanban-card-history',
  UNDO_ACTIONS: 'crm-kanban-undo-actions',
} as const;

// Helper function to generate unique IDs
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};


// Team member operations
export const teamStorage = {
  getTeamMembers: (): TeamMember[] => {
    return teamMembers;
  },

  getTeamMember: (id: string): TeamMember | undefined => {
    return teamMembers.find(member => member.id === id);
  },
};

// Undo operations
export const undoStorage = {
  getActions: (): UndoAction[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.UNDO_ACTIONS);
    return data ? JSON.parse(data) : [];
  },

  saveActions: (actions: UndoAction[]) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.UNDO_ACTIONS, JSON.stringify(actions));
  },

  addAction: (action: Omit<UndoAction, 'id'>) => {
    const actions = undoStorage.getActions();
    const newAction: UndoAction = {
      ...action,
      id: generateId(),
    };
    
    // Keep only last 10 actions
    const updatedActions = [...actions, newAction].slice(-10);
    undoStorage.saveActions(updatedActions);
    
    return newAction;
  },

  removeAction: (id: string) => {
    const actions = undoStorage.getActions().filter(action => action.id !== id);
    undoStorage.saveActions(actions);
  },

  clearExpiredActions: (maxAge: number = 30000) => { // 30 seconds default
    const actions = undoStorage.getActions();
    const now = Date.now();
    const validActions = actions.filter(action => now - action.timestamp < maxAge);
    undoStorage.saveActions(validActions);
  },
};

// Project operations
export const projectStorage = {
  getProjects: (): Project[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.PROJECTS);
    return data ? JSON.parse(data) : [];
  },

  saveProjects: (projects: Project[]) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
  },

  createProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Project => {
    const projects = projectStorage.getProjects();
    const newProject: Project = {
      ...project,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    projects.push(newProject);
    projectStorage.saveProjects(projects);
    return newProject;
  },

  updateProject: (id: string, updates: Partial<Project>) => {
    const projects = projectStorage.getProjects();
    const index = projects.findIndex(p => p.id === id);
    if (index !== -1) {
      projects[index] = { ...projects[index], ...updates, updatedAt: new Date().toISOString() };
      projectStorage.saveProjects(projects);
    }
  },

  deleteProject: (id: string) => {
    const projects = projectStorage.getProjects().filter(p => p.id !== id);
    projectStorage.saveProjects(projects);
  },
};

// Column operations
export const columnStorage = {
  getColumns: (): Column[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.COLUMNS);
    return data ? JSON.parse(data) : [];
  },

  saveColumns: (columns: Column[]) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.COLUMNS, JSON.stringify(columns));
  },

  getColumnsByProject: (projectId: string): Column[] => {
    const columns = columnStorage.getColumns();
    return columns
      .filter(column => column.projectId === projectId)
      .sort((a, b) => a.order - b.order);
  },

  createColumn: (column: Omit<Column, 'id' | 'createdAt'>): Column => {
    const columns = columnStorage.getColumns();
    const newColumn: Column = {
      ...column,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    columns.push(newColumn);
    columnStorage.saveColumns(columns);
    return newColumn;
  },

  updateColumn: (id: string, updates: Partial<Column>) => {
    const columns = columnStorage.getColumns();
    const index = columns.findIndex(c => c.id === id);
    if (index !== -1) {
      columns[index] = { ...columns[index], ...updates };
      columnStorage.saveColumns(columns);
    }
  },

  deleteColumn: (id: string) => {
    const columns = columnStorage.getColumns().filter(c => c.id !== id);
    columnStorage.saveColumns(columns);
  },

  reorderColumns: (projectId: string, columnIds: string[]) => {
    const columns = columnStorage.getColumnsByProject(projectId);
    columnIds.forEach((columnId, index) => {
      const column = columns.find(c => c.id === columnId);
      if (column) {
        columnStorage.updateColumn(columnId, { order: index });
      }
    });
  },
};

// Enhanced Card operations with ordering
export const cardStorage = {
  getCards: (): Card[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.CARDS);
    return data ? JSON.parse(data) : [];
  },

  saveCards: (cards: Card[]) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(cards));
  },

  getCardsByColumn: (columnId: string, sortOption?: { field: 'priority' | 'createdAt' | 'title', direction: 'asc' | 'desc' }): Card[] => {
    const cards = cardStorage.getCards();
    let columnCards = cards.filter(card => card.columnId === columnId);

    if (sortOption) {
      columnCards = columnCards.sort((a, b) => {
        let aValue: any = a[sortOption.field];
        let bValue: any = b[sortOption.field];

        if (sortOption.field === 'priority') {
          const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
          aValue = priorityOrder[aValue as keyof typeof priorityOrder];
          bValue = priorityOrder[bValue as keyof typeof priorityOrder];
        } else if (sortOption.field === 'createdAt') {
          aValue = new Date(aValue).getTime();
          bValue = new Date(bValue).getTime();
        }

        if (sortOption.direction === 'asc') {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });
    } else {
      // Default sort by order
      columnCards = columnCards.sort((a, b) => a.order - b.order);
    }

    return columnCards;
  },

  getCardsByProject: (projectId: string): Card[] => {
    const cards = cardStorage.getCards();
    return cards.filter(card => card.projectId === projectId);
  },

  createCard: (card: Omit<Card, 'id' | 'createdAt' | 'updatedAt' | 'order'>): Card => {
    const cards = cardStorage.getCards();
    const columnCards = cards.filter(c => c.columnId === card.columnId);
    
    const newCard: Card = {
      ...card,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      order: columnCards.length,
    };
    
    cards.push(newCard);
    cardStorage.saveCards(cards);
    return newCard;
  },

  updateCard: (id: string, updates: Partial<Card>) => {
    const cards = cardStorage.getCards();
    const index = cards.findIndex(c => c.id === id);
    if (index !== -1) {
      cards[index] = { ...cards[index], ...updates, updatedAt: new Date().toISOString() };
      cardStorage.saveCards(cards);
    }
  },

  deleteCard: (id: string) => {
    const cards = cardStorage.getCards().filter(c => c.id !== id);
    cardStorage.saveCards(cards);
  },

  moveCard: (cardId: string, newColumnId: string, newOrder?: number) => {
    const cards = cardStorage.getCards();
    const cardIndex = cards.findIndex(c => c.id === cardId);
    
    if (cardIndex !== -1) {
      const card = cards[cardIndex];
      const oldColumnId = card.columnId;
      
      // Update cards in old column
      const oldColumnCards = cards.filter(c => c.columnId === oldColumnId && c.id !== cardId);
      oldColumnCards.forEach((c, index) => {
        c.order = index;
      });
      
      // Update cards in new column
      const newColumnCards = cards.filter(c => c.columnId === newColumnId && c.id !== cardId);
      const targetOrder = newOrder !== undefined ? newOrder : newColumnCards.length;
      
      newColumnCards.forEach((c, index) => {
        c.order = index >= targetOrder ? index + 1 : index;
      });
      
      // Update the moved card
      card.columnId = newColumnId;
      card.order = targetOrder;
      card.updatedAt = new Date().toISOString();
      
      cardStorage.saveCards(cards);
    }
  },

  reorderCards: (columnId: string, cardIds: string[]) => {
    const cards = cardStorage.getCards();
    cardIds.forEach((cardId, index) => {
      const card = cards.find(c => c.id === cardId && c.columnId === columnId);
      if (card) {
        card.order = index;
      }
    });
    cardStorage.saveCards(cards);
  },
};

// Enhanced Card History with better tracking
export const cardHistoryStorage = {
  getHistory: (): CardHistory[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.CARD_HISTORY);
    return data ? JSON.parse(data) : [];
  },

  saveHistory: (history: CardHistory[]) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.CARD_HISTORY, JSON.stringify(history));
  },

  getHistoryByCard: (cardId: string): CardHistory[] => {
    const history = cardHistoryStorage.getHistory();
    return history
      .filter(entry => entry.cardId === cardId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  addHistoryEntry: (entry: Omit<CardHistory, 'id'>, columns: Column[], user?: User) => {
    const history = cardHistoryStorage.getHistory();
    const fromColumn = columns.find(col => col.id === entry.fromColumn);
    const toColumn = columns.find(col => col.id === entry.toColumn);
    
    const newEntry: CardHistory = {
      ...entry,
      id: generateId(),
      fromColumnTitle: fromColumn?.title,
      toColumnTitle: toColumn?.title,
      userName: user?.name || 'Unknown User',
    };
    
    history.push(newEntry);
    cardHistoryStorage.saveHistory(history);
    return newEntry;
  },

  recordCardMove: (cardId: string, fromColumn: string, toColumn: string, userId: string, columns: Column[], user?: User) => {
    return cardHistoryStorage.addHistoryEntry({
      cardId,
      fromColumn,
      toColumn,
      timestamp: new Date().toISOString(),
      userId,
    }, columns, user);
  },
};


export { STORAGE_KEYS };

