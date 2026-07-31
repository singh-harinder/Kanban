"use client";

import { useEffect, useState } from "react";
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
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { BoardWithCards, BoardColumn, CardWithAssignee } from "@/types/board";
import KanbanCard from "./KanbanCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface KanbanBoardProps {
  board: BoardWithCards | null;
  onCardMove?: (
    cardId: string,
    fromColumnId: string,
    toColumnId: string,
  ) => void;
}

export default function SingleBoard({ board, onCardMove }: KanbanBoardProps) {
  const [columns, setColumns] = useState(board?.columns ?? []);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [newColumnName, setNewColumnName] = useState("");
  const [addingColumn, setAddingColumn] = useState(false);
  const [editingCard, setEditingCard] = useState<{
    card: CardWithAssignee;
    columnId: string;
  } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const activeCard = (() => {
    if (!activeCardId) return null;
    for (const column of columns) {
      const card = column.cards.find((c) => c.id === activeCardId);
      if (card) return card;
    }
    return null;
  })();

  function handleDragStart(event: DragStartEvent) {
    setActiveCardId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveCardId(null);
    if (!over) return;

    const cardId = String(active.id);
    const targetColumnId = String(over.id);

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

    if (!movedCard || !fromColumnId || fromColumnId === targetColumnId) return;

    const capturedCard = movedCard;
    const capturedFrom = fromColumnId;

    setColumns((prev) =>
      prev.map((column) => {
        if (column.id === capturedFrom) {
          return {
            ...column,
            cards: column.cards.filter((c) => c.id !== cardId),
          };
        }
        if (column.id === targetColumnId) {
          return {
            ...column,
            cards: [
              ...column.cards,
              { ...capturedCard, columnId: targetColumnId },
            ],
          };
        }
        return column;
      }),
    );

    onCardMove?.(cardId, capturedFrom, targetColumnId);
  }

  function addColumn() {
    const name = newColumnName.trim();
    if (!name) return;
    const id = `col-${Date.now()}`;
    const now = new Date();
    const newColumn: BoardColumn = {
      id,
      name,
      boardId: board?.id ?? "",
      createdAt: now,
      updatedAt: now,
      lastUpdated: now,
      cards: [],
    };
    setColumns((prev) => [...prev, newColumn]);
    setNewColumnName("");
    setAddingColumn(false);
  }

  function addCard(columnId: string, title: string) {
    const trimmed = title.trim();
    if (!trimmed) return;
    const id = `card-${Date.now()}`;
    const now = new Date();
    const newCard: CardWithAssignee = {
      id,
      title: trimmed,
      content: null,
      columnId,
      createdAt: now,
      updatedAt: now,
      assignedTo: [],
    };
    setColumns((prev) =>
      prev.map((column) =>
        column.id === columnId
          ? { ...column, cards: [...column.cards, newCard] }
          : column,
      ),
    );
  }

  function updateCard(
    columnId: string,
    cardId: string,
    updates: Partial<
      Pick<CardWithAssignee, "title" | "content" | "assignedTo">
    >,
  ) {
    setColumns((prev) =>
      prev.map((column) =>
        column.id === columnId
          ? {
              ...column,
              cards: column.cards.map((c) =>
                c.id === cardId ? { ...c, ...updates } : c,
              ),
            }
          : column,
      ),
    );
  }

  function openEdit(card: CardWithAssignee, columnId: string) {
    setEditingCard({ card, columnId });
  }

  return (
    <>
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
                onEditCard={(card) => openEdit(card, column.id)}
              >
                {column.cards.map((card) => (
                  <KanbanCard
                    key={card.id}
                    card={card}
                    onEdit={(c) => openEdit(c, column.id)}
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
        onOpenChange={(open) => {
          if (!open) setEditingCard(null);
        }}
        onSave={(updates) => {
          if (editingCard) {
            updateCard(editingCard.columnId, editingCard.card.id, updates);
            setEditingCard(null);
          }
        }}
      />
    </>
  );
}

function DroppableColumn({
  column,
  children,
  onAddCard,
  onEditCard,
}: {
  column: BoardWithCards["columns"][number];
  children: React.ReactNode;
  onAddCard: (columnId: string, title: string) => void;
  onEditCard: (card: CardWithAssignee) => void;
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
        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-blue-600 px-2 text-xs font-semibold text-white">
          {column.cards.length}
        </span>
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

function EditCardSheet({
  open,
  card,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  card: CardWithAssignee | null;
  onOpenChange: (open: boolean) => void;
  onSave: (
    updates: Partial<
      Pick<CardWithAssignee, "title" | "content" | "assignedTo">
    >,
  ) => void;
}) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [assignedTo, setAssignedTo] = useState("");

  useEffect(() => {
    if (card) {
      setTitle(card.title);
      setContent(card.content ?? "");
      setAssignedTo(card.assignedTo.map((a) => a.user.name).join(", "));
    }
  }, [card]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const assigneeNames = assignedTo
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const now = new Date();
    onSave({
      title: title.trim(),
      content: content.trim(),
      assignedTo: assigneeNames.map((name, i) => ({
        cardId: card?.id ?? "",
        userId: `${card?.id}-user-${i}`,
        assignedAt: now,
        user: {
          id: `${card?.id}-user-${i}`,
          name,
          email: "",
          username: null,
          displayUsername: null,
          emailVerified: false,
          image: null,
          role: "USER" as const,
          createdAt: now,
          updatedAt: now,
        },
      })),
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Edit card</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-black">Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Card title"
              className="border-blue-200"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-black">Content</label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Card content"
              className="min-h-24 border-blue-200"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-black">
              Assigned to
            </label>
            <Input
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              placeholder="Comma-separated names"
              className="border-blue-200"
            />
            <p className="text-xs text-neutral-500">
              Separate multiple names with commas.
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save changes</Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
