"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { Plus, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { BoardColumn, BoardWithCards, CardWithAssignee } from "@/types/board";
import KanbanCard from "./KanbanCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User } from "@/generated/prisma";
import EditCardSheet from "./EditCardSheet";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getBoardAction } from "@/app/actions/board";
import {
  createCardAction,
  deleteCardAction,
  updateCardAction,
  updateCardColumnAction,
} from "@/app/actions/cards";
import {
  createColumnAction,
  deleteColumnAction,
  updateColumnAction,
} from "@/app/actions/column";
import EditColumnSheet from "./EditColumnSheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface KanbanBoardProps {
  initialBoard: BoardWithCards | null;
  users: User[];
  boardId: string;
  onCardMove?: (
    cardId: string,
    fromColumnId: string,
    toColumnId: string,
  ) => void;
}

export default function SingleBoard({
  initialBoard,
  users,
  boardId,
  onCardMove,
}: KanbanBoardProps) {
  const queryClient = useQueryClient();

  const { data: board } = useQuery({
    queryKey: ["board", boardId],
    queryFn: () => getBoardAction(boardId),
    initialData: initialBoard,
  });

  const columns = board?.columns ?? [];

  // To track which card is currently being dragged
  const [activeCardId, setActiveCardId] = useState<string | null>(null);

  // Holds what text is currently being typed into add new column input box
  const [newColumnName, setNewColumnName] = useState("");

  // Boolean for whether the "+ Add column" button is shown or the actual form is shown(inline form)
  const [addingColumn, setAddingColumn] = useState(false);

  // Tracks which card (and which column it belongs to) is currently open in the edit sheet.
  const [editingCard, setEditingCard] = useState<{
    card: CardWithAssignee;
  } | null>(null);

  // Track which column is being edited
  const [editingColumn, setEditingColumn] = useState<BoardColumn | null>(null);

  // Mutation to update a card
  const updateCardMutation = useMutation({
    mutationFn: updateCardAction,

    onMutate: async ({ cardId, title, content, assignedUserIds }) => {
      await queryClient.cancelQueries({ queryKey: ["board", boardId] });

      const previousBoard = queryClient.getQueryData<BoardWithCards>([
        "board",
        boardId,
      ]);

      queryClient.setQueryData<BoardWithCards>(["board", boardId], (old) => {
        if (!old) return old;

        const newAssignedTo = assignedUserIds
          .map((userId) => {
            const user = users.find((u) => u.id === userId);
            if (!user) return null;
            return {
              cardId,
              userId,
              assignedAt: new Date(),
              user,
            };
          })
          .filter((a): a is NonNullable<typeof a> => a !== null);

        return {
          ...old,
          columns: old.columns.map((column) => ({
            ...column,
            cards: column.cards.map((c) =>
              c.id === cardId
                ? { ...c, title, content, assignedTo: newAssignedTo }
                : c,
            ),
          })),
        };
      });

      return { previousBoard };
    },

    onError: (err, variables, context) => {
      if (context?.previousBoard) {
        queryClient.setQueryData(["board", boardId], context.previousBoard);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
    },
  });

  // Mutation to move a card to a different column
  const moveCardMutation = useMutation({
    mutationFn: updateCardColumnAction,
    onMutate: async ({ cardId, newColumnId }) => {
      // Stop any inflight query to prevent overwriting the optimistic update
      await queryClient.cancelQueries({ queryKey: ["board", boardId] });

      // Snapshop the current cache, in case we need to roll back
      const previousBoard = queryClient.getQueryData<BoardWithCards>([
        "board",
        boardId,
      ]);

      // Drectly edit the  cache to  reflect the move immediately
      queryClient.setQueryData<BoardWithCards>(["board", boardId], (old) => {
        // If nothing in cache, then nothing to update
        if (!old) return old;

        // Loop through every column, check if the column contains the card being moved, if it does save that card into movedCard
        let movedCard: CardWithAssignee | undefined;
        const columnsWithoutCard = old.columns.map((column) => {
          const found = column.cards.find((c) => c.id === cardId);
          if (found) movedCard = found;
          return {
            ...column,
            cards: column.cards.filter((c) => c.id !== cardId),
          };
        });

        // If somehow the card wasn't found in any column, then just return the old board state without making any changes
        if (!movedCard) return old;

        const cardToMove = movedCard;

        return {
          ...old,
          columns: columnsWithoutCard.map((column) =>
            column.id === newColumnId
              ? {
                  ...column,
                  cards: [
                    ...column.cards,
                    { ...cardToMove, columnId: newColumnId },
                  ],
                }
              : column,
          ),
        };
      });

      // 4. Pass the snapshot forward, for onError to use
      return { previousBoard };
    },

    onError: (err, variables, context) => {
      if (context?.previousBoard) {
        queryClient.setQueryData(["board", boardId], context.previousBoard);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
    },
  });

  // Mutation to add a new column to the board
  const addColumnMutation = useMutation({
    mutationFn: createColumnAction,
    onMutate: async ({ boardId, name }) => {
      // Stop any inflight query
      await queryClient.cancelQueries({ queryKey: ["board", boardId] });

      // Snapshot the current cache
      const previousBoard = queryClient.getQueryData<BoardWithCards>([
        "board",
        boardId,
      ]);

      // Directly update the cache
      queryClient.setQueryData<BoardWithCards>(["board", boardId], (old) => {
        if (!old) return old;

        const tempColumn = {
          id: `temp-${Date.now()}`,
          name: name,
          boardId: boardId,
          createdAt: new Date(),
          updatedAt: new Date(),
          lastUpdated: new Date(),
          cards: [],
        };
        return {
          ...old,
          columns: [...old.columns, tempColumn],
        };
      });
      return { previousBoard };
    },

    onError: (err, variables, context) => {
      if (context?.previousBoard) {
        queryClient.setQueryData(["board", boardId], context.previousBoard);
      }
    },

    // Invalidate cache on success
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
    },
  });

  // Mutation to add a new card
  const addCardMutation = useMutation({
    mutationFn: createCardAction,
    onMutate: async ({ title, columnId }) => {
      // Stop any inflight query
      await queryClient.cancelQueries({ queryKey: ["board", boardId] });

      // Snapshot the current cache
      const previousBoard = queryClient.getQueryData<BoardWithCards>([
        "board",
        boardId,
      ]);

      // Directly update the cache
      queryClient.setQueryData<BoardWithCards>(["board", boardId], (old) => {
        if (!old) return old;

        const tempCard = {
          id: `temp-${Date.now()}`,
          title: title,
          content: null,
          columnId: columnId,
          createdAt: new Date(),
          updatedAt: new Date(),
          assignedTo: [],
        };

        return {
          ...old,
          columns: old.columns.map((column) =>
            column.id === columnId
              ? { ...column, cards: [...column.cards, tempCard] }
              : column,
          ),
        };
      });

      return { previousBoard };
    },

    onError: (err, variables, context) => {
      if (context?.previousBoard) {
        queryClient.setQueryData(["board", boardId], context.previousBoard);
      }
    },

    // Invalidate cache on success
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
    },
  });

  // Mutation to delete a card
  const deleteCardMutation = useMutation({
    mutationFn: deleteCardAction,
    onMutate: async ({ cardId }) => {
      // Stop any inflight query
      await queryClient.cancelQueries({ queryKey: ["board", boardId] });

      // Snapshot the current cache
      const previousBoard = queryClient.getQueryData<BoardWithCards>([
        "board",
        boardId,
      ]);

      // Directly update the cache
      queryClient.setQueryData<BoardWithCards>(["board", boardId], (old) => {
        if (!old) return old;

        return {
          ...old,
          columns: old.columns.map((column) => ({
            ...column,
            cards: column.cards.filter((c) => c.id !== cardId),
          })),
        };
      });

      return { previousBoard };
    },

    onError: (err, variables, context) => {
      if (context?.previousBoard) {
        queryClient.setQueryData(["board", boardId], context.previousBoard);
      }
    },

    // Invalidate cache on success
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
    },
  });

  // Mutation to update a column name
  const updateColumnMutation = useMutation({
    mutationFn: updateColumnAction,
    onMutate: async ({ columnId, name }) => {
      // Stop any inflight query
      await queryClient.cancelQueries({ queryKey: ["board", boardId] });

      // Snapshot the current cache
      const previousBoard = queryClient.getQueryData<BoardWithCards>([
        "board",
        boardId,
      ]);

      // Directly update the cache
      queryClient.setQueryData<BoardWithCards>(["board", boardId], (old) => {
        if (!old) return old;

        return {
          ...old,
          columns: old.columns.map((column) =>
            column.id === columnId ? { ...column, name } : column,
          ),
        };
      });
      return { previousBoard };
    },

    onError: (err, variables, context) => {
      if (context?.previousBoard) {
        queryClient.setQueryData(["board", boardId], context.previousBoard);
      }
    },

    // Invalidate cache on success
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
    },
  });

  // Mutation to delete a column
  const deleteColumnMutation = useMutation({
    mutationFn: deleteColumnAction,
    onMutate: async ({ columnId }) => {
      // Stop any inflight query
      await queryClient.cancelQueries({ queryKey: ["board", boardId] });

      // Snapshot the current cache
      const previousBoard = queryClient.getQueryData<BoardWithCards>([
        "board",
        boardId,
      ]);

      // Directly update the cache
      queryClient.setQueryData<BoardWithCards>(["board", boardId], (old) => {
        if (!old) return old;

        return {
          ...old,
          columns: old.columns.filter((column) => column.id !== columnId),
        };
      });
      return { previousBoard };
    },

    onError: (err, variables, context) => {
      if (context?.previousBoard) {
        queryClient.setQueryData(["board", boardId], context.previousBoard);
      }
    },

    // Invalidate cache on success
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
    },
  });

  // When dnd-kit starts recognizing a drag
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  // Search the column array for matching full card. If activeCardId is null, this means nothing is being dragged.
  const activeCard = (() => {
    if (!activeCardId) return null;
    for (const column of columns) {
      const card = column.cards.find((c) => c.id === activeCardId);
      if (card) return card;
    }
    return null;
  })();

  // start the drag, set the activeCardId to the id of the card being dragged
  function handleDragStart(event: DragStartEvent) {
    setActiveCardId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    // clear the drag state, return null if dropped in an invalid place
    const { active, over } = event;
    setActiveCardId(null);
    if (!over) return;

    const cardId = String(active.id);
    const targetColumnId = String(over.id);

    // Find the column from which the card was dragged and get the card itself as well.
    let fromColumnId: string | undefined;
    let movedCard: CardWithAssignee | undefined;
    for (const column of columns) {
      const found = column.cards.find((c) => c.id === cardId);
      if (found) {
        fromColumnId = column.id;
        movedCard = found;
        break;
      }
    }

    // Safety check if card wasn't found or if the card was dropped in the same column it was dragged from.
    if (!movedCard || !fromColumnId || fromColumnId === targetColumnId) return;

    const capturedFrom = fromColumnId;

    moveCardMutation.mutate({
      cardId,
      newColumnId: targetColumnId,
    });

    onCardMove?.(cardId, capturedFrom, targetColumnId);
  }

  // Add column fuction
  function addColumn() {
    const name = newColumnName.trim();
    if (!name || !board?.id) return;
    addColumnMutation.mutate({ boardId: board.id, name });
    setNewColumnName("");
    setAddingColumn(false);
  }

  // add card function
  function addCard(columnId: string, title: string) {
    const trimmed = title.trim();
    if (!trimmed) return;
    addCardMutation.mutate({ columnId, title: trimmed });
  }

  // update card function
  function updateCard(
    cardId: string,
    updates: { title: string; content: string; assignedUserIds: string[] },
  ) {
    updateCardMutation.mutate({ cardId, ...updates });
  }

  // delete card function
  function deleteCard(cardId: string) {
    deleteCardMutation.mutate({ cardId });
  }

  // delete column function
  function deleteColumn(columnId: string) {
    deleteColumnMutation.mutate({ columnId });
  }

  // function to rename column
  function renameColumn(columnId: string, name: string) {
    updateColumnMutation.mutate({ columnId, name });
  }

  // function to open the edit sheet for a column
  function openEditColumn(column: BoardColumn) {
    setEditingColumn(column);
  }

  // function to open the edit sheet for a card
  function openEdit(card: CardWithAssignee) {
    setEditingCard({ card });
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold text-black">
        {board?.name ?? "Untitled board"}
      </h1>
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="w-full">
          <div className="flex flex-wrap gap-4 pb-4">
            {columns.map((column) => (
              <DroppableColumn
                key={column.id}
                column={column}
                onAddCard={addCard}
                onEditColumn={openEditColumn}
              >
                {column.cards.map((card) => (
                  <KanbanCard
                    key={card.id}
                    card={card}
                    onEdit={(c) => openEdit(c)}
                  />
                ))}
              </DroppableColumn>
            ))}

            <div className="w-72 shrink-0">
              {addingColumn ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addColumn();
                  }}
                  className="rounded-xl border border-blue-200 bg-blue-50/60 p-3"
                >
                  <Input
                    autoFocus
                    value={newColumnName}
                    onChange={(e) => setNewColumnName(e.target.value)}
                    placeholder="Column name"
                    className="border-blue-200 bg-white text-sm"
                    onBlur={() => {
                      if (!newColumnName.trim()) setAddingColumn(false);
                    }}
                  />
                  <div className="mt-2 flex gap-2">
                    <Button type="submit" size="sm">
                      Add column
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setAddingColumn(false);
                        setNewColumnName("");
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setAddingColumn(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-blue-300 bg-blue-50/40 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100/70"
                >
                  <Plus className="h-4 w-4" />
                  Add column
                </button>
              )}
            </div>
          </div>
        </div>
        <DragOverlay>
          {activeCard ? (
            <div className="rotate-2 cursor-grabbing opacity-80">
              <KanbanCard card={activeCard} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <EditCardSheet
        open={!!editingCard}
        card={editingCard?.card ?? null}
        users={users}
        onOpenChange={(open) => {
          if (!open) setEditingCard(null);
        }}
        onSave={(updates) => {
          if (editingCard) {
            updateCard(editingCard.card.id, updates);
            setEditingCard(null);
          }
        }}
        onDelete={(cardId) => {
          deleteCard(cardId);
          setEditingCard(null);
        }}
      />

      <EditColumnSheet
        open={!!editingColumn}
        column={editingColumn}
        onOpenChange={(open) => {
          if (!open) setEditingColumn(null);
        }}
        onSave={(columnId, name) => {
          renameColumn(columnId, name);
          setEditingColumn(null);
        }}
        onDelete={(columnId) => {
          deleteColumn(columnId);
          setEditingColumn(null);
        }}
      />
    </>
  );
}

function DroppableColumn({
  column,
  children,
  onAddCard,
  onEditColumn,
}: {
  column: BoardWithCards["columns"][number];
  children: React.ReactNode;
  onAddCard: (columnId: string, title: string) => void;
  onEditColumn: (column: BoardWithCards["columns"][number]) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const [newCardTitle, setNewCardTitle] = useState("");
  const [addingCard, setAddingCard] = useState(false);

  function submitCard(e: React.FormEvent) {
    e.preventDefault();
    if (!newCardTitle.trim()) return;
    onAddCard(column.id, newCardTitle);
    setNewCardTitle("");
    setAddingCard(false);
  }

  return (
    <section
      ref={setNodeRef}
      className={cn(
        "flex w-72 shrink-0 flex-col rounded-xl border border-blue-200 bg-blue-50/60 transition-colors",
        isOver && "border-blue-400 bg-blue-100/80 ring-2 ring-blue-300",
      )}
      aria-label={column.name}
    >
      <header className="flex items-center justify-between gap-2 border-b border-blue-200 px-4 py-3">
        <h3 className="text-sm font-bold text-black">{column.name}</h3>
        <div className="flex items-center gap-1.5">
          <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-blue-600 px-2 text-xs font-semibold text-white">
            {column.cards.length}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="rounded p-1 text-blue-400 hover:bg-blue-100 hover:text-blue-700"
                aria-label="Column options"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEditColumn(column)}>
                Edit column
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <div className="flex min-h-24 flex-1 flex-col gap-2 p-3">
        {column.cards.length === 0 && !addingCard ? (
          <p className="rounded-lg border border-dashed border-blue-300 px-3 py-6 text-center text-xs font-normal text-black">
            Drop cards here
          </p>
        ) : (
          children
        )}

        {addingCard ? (
          <form onSubmit={submitCard} className="mt-1">
            <Input
              autoFocus
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              placeholder="Card title"
              className="border-blue-200 bg-white text-sm"
              onBlur={() => {
                if (!newCardTitle.trim()) setAddingCard(false);
              }}
            />
            <div className="mt-2 flex gap-2">
              <Button type="submit" size="sm">
                Add card
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setAddingCard(false);
                  setNewCardTitle("");
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setAddingCard(true)}
            className="mt-1 flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-blue-300 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100/70"
          >
            <Plus className="h-3.5 w-3.5" />
            Add card
          </button>
        )}
      </div>
    </section>
  );
}
