'use client';

import { useState } from 'react';
import { Card as CardType, TeamMember } from '@/types';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { MoreVertical, Clock, AlertCircle, CheckCircle, User } from 'lucide-react';
import EnhancedCardModal from './EnhancedCardModal';

interface EnhancedCardProps {
  card: CardType;
  index: number;
  onUpdate: (cardId: string, updates: Partial<CardType>) => void;
  onDelete: (cardId: string) => void;
  teamMembers: TeamMember[];
  columnCards?: CardType[]; // For reordering context
}

export default function EnhancedCard({ card, index, onUpdate, onDelete, teamMembers, columnCards = [] }: EnhancedCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: card.id,
    data: {
      type: 'card',
      card,
      columnId: card.columnId,
      title: card.title,
      description: card.description,
      columnCards, // Pass column cards for reordering
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'High':
        return <AlertCircle className="w-3 h-3 text-red-500" />;
      case 'Medium':
        return <Clock className="w-3 h-3 text-yellow-500" />;
      case 'Low':
        return <CheckCircle className="w-3 h-3 text-green-500" />;
      default:
        return null;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'border-l-red-500';
      case 'Medium':
        return 'border-l-yellow-500';
      case 'Low':
        return 'border-l-green-500';
      default:
        return 'border-l-gray-500';
    }
  };

  const getAssignee = () => {
    return teamMembers.find(member => member.id === card.assigneeId);
  };

  const assignee = getAssignee();

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="bg-gray-300 rounded-lg border-2 border-dashed border-primary opacity-50 h-20"
      />
    );
  }

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={`bg-white rounded-lg shadow-sm border-l-4 ${getPriorityColor(card.priority)} cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow`}
        {...attributes}
        {...listeners}
      >
        <div className="p-3">
          <div className="flex items-start justify-between mb-2">
            <h4 
              className="font-medium text-sm text-gray-900 cursor-pointer hover:text-primary flex-1"
              onClick={() => setShowModal(true)}
            >
              {card.title}
            </h4>
            
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <MoreVertical className="w-3 h-3" />
              </button>
              
              {showMenu && (
                <div className="absolute right-0 top-6 bg-white rounded-lg shadow-lg py-1 z-10 min-w-32">
                  <button
                    onClick={() => {
                      setShowModal(true);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      onDelete(card.id);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-gray-100"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
          
          {card.description && (
            <p className="text-xs text-gray-600 mb-2 line-clamp-2">
              {card.description}
            </p>
          )}
          
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1">
                {getPriorityIcon(card.priority)}
                <span>{card.priority}</span>
              </div>
              
              {assignee && (
                <div className="flex items-center space-x-1">
                  <User className="w-3 h-3" />
                  <span>{assignee.name.split(' ')[0]}</span>
                </div>
              )}
            </div>
            <span>{new Date(card.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {showModal && (
        <EnhancedCardModal
          card={card}
          teamMembers={teamMembers}
          onUpdate={onUpdate}
          onClose={() => setShowModal(false)}
        />
      )}

      {/* Close menu when clicking outside */}
      {showMenu && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setShowMenu(false)}
        />
      )}
    </>
  );
}