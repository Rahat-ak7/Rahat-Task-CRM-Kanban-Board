'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import {
  DndContext,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  KeyboardSensor,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
  closestCorners,
  DragMoveEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface DragDropContextType {
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  activeCardData: any;
  setActiveCardData: (data: any) => void;
}

const DragDropContext = createContext<DragDropContextType | undefined>(undefined);

interface DragDropProviderProps {
  children: ReactNode;
  onMoveCard?: (cardId: string, fromColumnId: string, toColumnId: string, newOrder?: number) => void;
  onReorderCards?: (columnId: string, cardIds: string[]) => void;
}

export function DragDropProvider({ children, onMoveCard, onReorderCards }: DragDropProviderProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeCardData, setActiveCardData] = useState<any>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);
    setActiveCardData(active.data.current);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    
    if (!over) {
      setOverId(null);
      return;
    }

    setOverId(over.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveId(null);
      setActiveCardData(null);
      setOverId(null);
      return;
    }

    const activeId = active.id as string;
    const overId = over.id as string;

    // If dropping over a different column
    if (active.data.current?.type === 'card' && over.data.current?.type === 'column') {
      const fromColumnId = active.data.current.columnId;
      const toColumnId = overId;
      
      if (fromColumnId !== toColumnId && onMoveCard) {
        onMoveCard(activeId, fromColumnId, toColumnId);
      }
    }
    // If dropping over another card
    else if (active.data.current?.type === 'card' && over.data.current?.type === 'card') {
      const fromColumnId = active.data.current.columnId;
      const toColumnId = over.data.current.columnId;
      
      if (fromColumnId === toColumnId) {
        // Reorder within same column
        if (onReorderCards) {
          const columnCards = active.data.current.columnCards || [];
          const oldIndex = columnCards.findIndex((card: any) => card.id === activeId);
          const newIndex = columnCards.findIndex((card: any) => card.id === overId);
          
          if (oldIndex !== newIndex) {
            const newOrder = arrayMove(columnCards, oldIndex, newIndex);
            onReorderCards(fromColumnId, newOrder.map((card: any) => card.id));
          }
        }
      } else {
        // Move to different column
        if (onMoveCard) {
          onMoveCard(activeId, fromColumnId, toColumnId);
        }
      }
    }

    setActiveId(null);
    setActiveCardData(null);
    setOverId(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
    >
      <DragDropContext.Provider value={{ 
        activeId, 
        setActiveId, 
        activeCardData, 
        setActiveCardData 
      }}>
        {children}
        <DragOverlay>
          {activeId && activeCardData?.type === 'card' ? (
            <div className="bg-white rounded-lg shadow-lg border-2 border-primary transform rotate-3 opacity-80 p-3 max-w-72">
              <div className="font-medium text-sm text-gray-900">
                {activeCardData.title}
              </div>
              {activeCardData.description && (
                <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                  {activeCardData.description}
                </p>
              )}
            </div>
          ) : null}
        </DragOverlay>
      </DragDropContext.Provider>
    </DndContext>
  );
}

// Custom hook for sortable items
export function useSortableItem(id: string, data?: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id,
    data,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return {
    attributes,
    listeners,
    setNodeRef,
    style,
    isDragging,
  };
}

export function useDragDrop() {
  const context = useContext(DragDropContext);
  if (context === undefined) {
    throw new Error('useDragDrop must be used within a DragDropProvider');
  }
  return context;
}