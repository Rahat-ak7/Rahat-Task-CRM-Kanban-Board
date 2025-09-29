
"use client";

import { useState } from "react";
import { Column as ColumnType, Card as CardType, TeamMember } from "@/types";
import EnhancedCard from "./EnhancedCard";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { MoreVertical, Plus, X, GripVertical } from "lucide-react";

interface EnhancedColumnProps {
  column: ColumnType;
  cards: CardType[];
  onUpdateColumn: (columnId: string, title: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onCreateCard: (
    columnId: string,
    title: string,
    description: string,
    priority: "Low" | "Medium" | "High",
    assigneeId?: string
  ) => void;
  onUpdateCard: (cardId: string, updates: Partial<CardType>) => void;
  onDeleteCard: (cardId: string) => void;
  onMoveCard: (
    cardId: string,
    fromColumnId: string,
    toColumnId: string,
    newOrder?: number
  ) => void;
  teamMembers: TeamMember[];
}

export default function EnhancedColumn({
  column,
  cards,
  onUpdateColumn,
  onDeleteColumn,
  onCreateCard,
  onUpdateCard,
  onDeleteCard,
  onMoveCard,
  teamMembers,
}: EnhancedColumnProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(column.title);
  const [showAddCard, setShowAddCard] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: column.id,
    data: {
      type: 'column',
      column,
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleTitleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && title !== column.title) {
      onUpdateColumn(column.id, title.trim());
    }
    setIsEditing(false);
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="min-w-72 bg-gray-300 rounded-lg p-3 opacity-50 border-2 border-dashed border-primary"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="min-w-72 bg-gray-200 rounded-lg p-3 flex flex-col"
      {...attributes}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2 flex-1">
          <div
            {...listeners}
            className="p-1 hover:bg-white/50 rounded cursor-grab active:cursor-grabbing"
          >
            <GripVertical className="w-4 h-4 text-gray-500" />
          </div>

          {isEditing ? (
            <form onSubmit={handleTitleSubmit} className="flex-1">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={handleTitleSubmit}
                className="w-full px-2 py-1 text-sm font-semibold bg-white rounded border border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                autoFocus
              />
            </form>
          ) : (
            <h3
              className="flex-1 text-sm font-semibold text-gray-800 cursor-text px-2 py-1 rounded hover:bg-white/50"
              onClick={() => setIsEditing(true)}
            >
              {column.title}{" "}
              <span className="text-gray-500 ml-1">({cards.length})</span>
            </h3>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 hover:bg-white/50 rounded transition-colors"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-8 bg-white rounded-lg shadow-lg py-1 z-10 min-w-32">
              <button
                onClick={() => {
                  setIsEditing(true);
                  setShowMenu(false);
                }}
                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
              >
                Rename
              </button>
              <button
                onClick={() => {
                  onDeleteColumn(column.id);
                  setShowMenu(false);
                }}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Cards List */}
      <div className="flex-1 space-y-2 min-h-20">
        {cards.map((card, index) => (
          <EnhancedCard
            key={card.id}
            card={card}
            index={index}
            onUpdate={onUpdateCard}
            onDelete={onDeleteCard}
            teamMembers={teamMembers}
            columnCards={cards} // Pass column cards for reordering
          />
        ))}

        {cards.length === 0 && !showAddCard && (
          <div className="text-center text-gray-500 text-sm py-8">
            No cards yet
          </div>
        )}
      </div>

      {/* Add Card Button */}
      <div className="mt-2">
        {showAddCard ? (
          <EnhancedCardForm
            columnId={column.id}
            teamMembers={teamMembers}
            onSubmit={onCreateCard}
            onCancel={() => setShowAddCard(false)}
          />
        ) : (
          <button
            onClick={() => setShowAddCard(true)}
            className="w-full flex items-center justify-center space-x-2 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-white/50 rounded transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add a card</span>
          </button>
        )}
      </div>

      {/* Close menu when clicking outside */}
      {showMenu && (
        <div className="fixed inset-0 z-0" onClick={() => setShowMenu(false)} />
      )}
    </div>
  );
}

// Enhanced Card Form Component (unchanged)
interface EnhancedCardFormProps {
  columnId: string;
  teamMembers: TeamMember[];
  onSubmit: (
    columnId: string,
    title: string,
    description: string,
    priority: "Low" | "Medium" | "High",
    assigneeId?: string
  ) => void;
  onCancel: () => void;
}

function EnhancedCardForm({
  columnId,
  teamMembers,
  onSubmit,
  onCancel,
}: EnhancedCardFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [assigneeId, setAssigneeId] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onSubmit(columnId, title, description, priority, assigneeId || undefined);
      setTitle("");
      setDescription("");
      setPriority("Medium");
      setAssigneeId("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg p-3 shadow-sm">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Enter card title"
        className="w-full px-2 py-1 text-sm border border-gray-300 rounded mb-2 focus:outline-none focus:ring-1 focus:ring-primary"
        autoFocus
      />

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Enter description (optional)"
        rows={2}
        className="w-full px-2 py-1 text-sm border border-gray-300 rounded mb-2 focus:outline-none focus:ring-1 focus:ring-primary"
      />

      <div className="grid grid-cols-2 gap-2 mb-3">
        <select
          value={priority}
          onChange={(e) =>
            setPriority(e.target.value as "Low" | "Medium" | "High")
          }
          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="Low">Low Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="High">High Priority</option>
        </select>

        <select
          value={assigneeId}
          onChange={(e) => setAssigneeId(e.target.value)}
          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Unassigned</option>
          {teamMembers.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex space-x-2">
        <button type="submit" className="btn-primary flex-1 text-sm py-1">
          Add Card
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="p-1 hover:bg-gray-100 rounded transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}