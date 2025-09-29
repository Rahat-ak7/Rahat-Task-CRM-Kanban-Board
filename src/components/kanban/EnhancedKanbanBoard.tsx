// src/components/kanban/EnhancedKanbanBoard.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  Project,
  Column as ColumnType,
  Card as CardType,
  BoardFilters,
  SortOption,
  User,
} from "@/types";
import {
  columnStorage,
  cardStorage,
  cardHistoryStorage,
  teamStorage,
  undoStorage,
} from "@/lib/storage";
import EnhancedColumn from "./EnhancedColumn";
import { DragDropProvider } from "@/contexts/DragDropContext";
import {
  Plus,
  Settings,
  ArrowLeft,
  Filter,
  SortAsc,
  Users,
  Search,
} from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

interface EnhancedKanbanBoardProps {
  project: Project;
}

export default function EnhancedKanbanBoard({
  project,
}: EnhancedKanbanBoardProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [columns, setColumns] = useState<ColumnType[]>([]);
  const [cards, setCards] = useState<CardType[]>([]);
  const [showAddColumn, setShowAddColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState("");
  const [filters, setFilters] = useState<BoardFilters>({});
  const [sortOption, setSortOption] = useState<SortOption>({
    field: "createdAt",
    direction: "asc",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadColumns();
    loadCards();
    // Clean up expired undo actions
    undoStorage.clearExpiredActions();
  }, [project.id]);

  const loadColumns = () => {
    const projectColumns = columnStorage.getColumnsByProject(project.id);
    setColumns(projectColumns);
  };

  const loadCards = () => {
    const projectCards = cardStorage.getCardsByProject(project.id);
    setCards(projectCards);
  };

  const handleAddColumn = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newColumnTitle.trim()) {
      toast.error("Column title is required");
      return;
    }

    const newColumn = columnStorage.createColumn({
      title: newColumnTitle.trim(),
      projectId: project.id,
      order: columns.length,
    });

    setColumns((prev) => [...prev, newColumn]);
    setNewColumnTitle("");
    setShowAddColumn(false);
    toast.success("Column added successfully!");
  };

  const handleUpdateColumn = (columnId: string, title: string) => {
    columnStorage.updateColumn(columnId, { title });
    loadColumns();
    toast.success("Column updated successfully!");
  };

  const handleDeleteColumn = (columnId: string) => {
    const columnCards = cards.filter((card) => card.columnId === columnId);

    // Store undo action before deletion
    const undoAction = undoStorage.addAction({
      type: "delete-column",
      data: {
        column: columns.find((c) => c.id === columnId),
        cards: columnCards,
      },
      timestamp: Date.now(),
    });

    columnStorage.deleteColumn(columnId);
    loadColumns();

    toast.success(
      (t) => (
        <div className="flex items-center space-x-2">
          <span>Column deleted</span>
          <button
            onClick={() => {
              handleUndo(undoAction.id);
              toast.dismiss(t.id);
            }}
            className="underline hover:text-primary transition-colors"
          >
            Undo
          </button>
        </div>
      ),
      { duration: 5000 }
    );
  };

  const handleCreateCard = (
    columnId: string,
    title: string,
    description: string,
    priority: "Low" | "Medium" | "High",
    assigneeId?: string
  ) => {
    if (!session?.user?.email) {
      toast.error("User not authenticated");
      return;
    }

    const newCard = cardStorage.createCard({
      title: title.trim(),
      description: description.trim(),
      priority,
      columnId,
      projectId: project.id,
      createdBy: session.user.email,
      assigneeId,
    });

    setCards((prev) => [...prev, newCard]);
    toast.success("Card created successfully!");
  };

  const handleUpdateCard = (cardId: string, updates: Partial<CardType>) => {
    cardStorage.updateCard(cardId, updates);
    loadCards();
    toast.success("Card updated successfully!");
  };

  const handleDeleteCard = (cardId: string) => {
    const card = cards.find((c) => c.id === cardId);

    // Store undo action before deletion
    const undoAction = undoStorage.addAction({
      type: "delete-card",
      data: { card },
      timestamp: Date.now(),
    });

    cardStorage.deleteCard(cardId);
    loadCards();

    toast.success(
      (t) => (
        <div className="flex items-center space-x-2">
          <span>Card deleted</span>
          <button
            onClick={() => {
              handleUndo(undoAction.id);
              toast.dismiss(t.id);
            }}
            className="underline hover:text-primary transition-colors"
          >
            Undo
          </button>
        </div>
      ),
      { duration: 5000 }
    );
  };

  // Enhanced move card handler with reordering support
  const handleMoveCard = (
    cardId: string,
    fromColumnId: string,
    toColumnId: string,
    newOrder?: number
  ) => {
    if (fromColumnId === toColumnId) return;

    const card = cards.find((c) => c.id === cardId);
    if (!card) return;

    // Store undo action before moving
    const undoAction = undoStorage.addAction({
      type: "move-card",
      data: { cardId, fromColumnId, toColumnId, previousOrder: card.order },
      timestamp: Date.now(),
    });

    cardStorage.moveCard(cardId, toColumnId, newOrder);

    if (session?.user) {
      cardHistoryStorage.recordCardMove(
        cardId,
        fromColumnId,
        toColumnId,
        session.user.id,
        columns,
        session.user as User
      );
    }

    loadCards();
  };

  // New handler for reordering cards within the same column
  const handleReorderCards = (columnId: string, cardIds: string[]) => {
    cardStorage.reorderCards(columnId, cardIds);
    loadCards();
  };

  const handleUndo = (actionId: string) => {
    const action = undoStorage.getActions().find((a) => a.id === actionId);
    if (!action) return;

    switch (action.type) {
      case "delete-card":
        if (action.data.card) {
          cardStorage.createCard(action.data.card);
          loadCards();
          toast.success("Card restored!");
        }
        break;

      case "delete-column":
        if (action.data.column) {
          columnStorage.createColumn(action.data.column);
          action.data.cards.forEach((card: CardType) => {
            cardStorage.createCard(card);
          });
          loadColumns();
          loadCards();
          toast.success("Column restored!");
        }
        break;

      case "move-card":
        cardStorage.moveCard(
          action.data.cardId,
          action.data.fromColumnId,
          action.data.previousOrder
        );
        loadCards();
        toast.success("Move undone!");
        break;
    }

    undoStorage.removeAction(actionId);
  };

  const filteredAndSortedCards = (columnId: string) => {
    let columnCards = cards.filter((card) => card.columnId === columnId);

    // Apply filters
    if (filters.priority) {
      columnCards = columnCards.filter(
        (card) => card.priority === filters.priority
      );
    }

    if (filters.assigneeId) {
      columnCards = columnCards.filter(
        (card) => card.assigneeId === filters.assigneeId
      );
    }

    if (searchTerm) {
      columnCards = columnCards.filter(
        (card) =>
          card.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          card.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply sorting
    columnCards = columnCards.sort((a, b) => {
      let aValue: any = a[sortOption.field];
      let bValue: any = b[sortOption.field];

      if (sortOption.field === "priority") {
        const priorityOrder = { High: 3, Medium: 2, Low: 1 };
        aValue = priorityOrder[aValue as keyof typeof priorityOrder];
        bValue = priorityOrder[bValue as keyof typeof priorityOrder];
      } else if (sortOption.field === "createdAt") {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      } else if (sortOption.field === "title") {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortOption.direction === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return columnCards;
  };

  const clearFilters = () => {
    setFilters({});
    setSearchTerm("");
  };

  const teamMembers = teamStorage.getTeamMembers();

  return (
    <DragDropProvider 
      onMoveCard={handleMoveCard}
      onReorderCards={handleReorderCards}
    >
      <div className="min-h-screen bg-gray-100">
        {/* Enhanced Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => router.push("/dashboard")}
                  className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Back to Projects</span>
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {project.name}
                  </h1>
                  {project.description && (
                    <p className="text-gray-600 text-sm">
                      {project.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <button className="btn-secondary flex items-center space-x-2">
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </button>
              </div>
            </div>

            {/* Filters and Search Bar */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative flex-1 min-w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search cards..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Filter className="w-4 h-4" />
                  <span>Filters</span>
                  {(filters.priority || filters.assigneeId) && (
                    <span className="bg-primary text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">
                      !
                    </span>
                  )}
                </button>

                <select
                  value={`${sortOption.field}-${sortOption.direction}`}
                  onChange={(e) => {
                    const [field, direction] = e.target.value.split("-");
                    setSortOption({
                      field: field as any,
                      direction: direction as any,
                    });
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="createdAt-desc">Newest First</option>
                  <option value="createdAt-asc">Oldest First</option>
                  <option value="priority-desc">Priority (High to Low)</option>
                  <option value="priority-asc">Priority (Low to High)</option>
                  <option value="title-asc">Title (A-Z)</option>
                  <option value="title-desc">Title (Z-A)</option>
                </select>

                {(filters.priority || filters.assigneeId || searchTerm) && (
                  <button
                    onClick={clearFilters}
                    className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>

            {/* Expanded Filters */}
            {showFilters && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Priority
                    </label>
                    <select
                      value={filters.priority || ""}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          priority:
                            (e.target.value as "Low" | "Medium" | "High") ||
                            undefined,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="">All Priorities</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Assignee
                    </label>
                    <select
                      value={filters.assigneeId || ""}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          assigneeId: e.target.value || undefined,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="">All Assignees</option>
                      {teamMembers.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Board */}
        <div className="container mx-auto px-4 py-6">
          <div className="flex space-x-4 overflow-x-auto pb-4">
            {columns.map((column) => (
              <EnhancedColumn
                key={column.id}
                column={column}
                cards={filteredAndSortedCards(column.id)}
                onUpdateColumn={handleUpdateColumn}
                onDeleteColumn={handleDeleteColumn}
                onCreateCard={handleCreateCard}
                onUpdateCard={handleUpdateCard}
                onDeleteCard={handleDeleteCard}
                onMoveCard={handleMoveCard}
                teamMembers={teamMembers}
              />
            ))}

            {/* Add Column Button */}
            <div className="min-w-72">
              {showAddColumn ? (
                <div className="bg-gray-200 rounded-lg p-4">
                  <form onSubmit={handleAddColumn}>
                    <input
                      type="text"
                      value={newColumnTitle}
                      onChange={(e) => setNewColumnTitle(e.target.value)}
                      placeholder="Enter column title"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-primary"
                      autoFocus
                    />
                    <div className="flex space-x-2">
                      <button type="submit" className="btn-primary flex-1">
                        Add Column
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddColumn(false)}
                        className="btn-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <button
                  onClick={() => setShowAddColumn(true)}
                  className="w-full h-16 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary hover:bg-accent/20 transition-colors duration-200 flex items-center justify-center text-gray-600 hover:text-primary"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add Column
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </DragDropProvider>
  );
}

