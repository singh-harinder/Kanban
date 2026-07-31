"use client";

import { useDraggable } from "@dnd-kit/core";
import { Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { CardWithAssignee } from "@/types/card";

interface KanbanCardProps {
  card: CardWithAssignee;
  onEdit?: (card: CardWithAssignee) => void;
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function KanbanCard({ card, onEdit }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: card.id,
    data: { card },
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={cn(
        "group relative cursor-grab rounded-lg border border-blue-200 bg-white p-3 shadow-sm transition active:cursor-grabbing hover:border-blue-400 hover:shadow-md",
        isDragging && "opacity-40",
      )}
      aria-roledescription="Draggable card"
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h4 className="text-sm font-semibold leading-snug text-black text-pretty">
          {card.title}
        </h4>
        {onEdit && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onEdit(card);
            }}
            className="shrink-0 rounded p-1 text-blue-400 opacity-0 transition hover:bg-blue-100 hover:text-blue-700 group-hover:opacity-100"
            aria-label="Edit card"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {card.content ? (
        <p className="text-xs font-normal leading-relaxed text-black text-pretty">
          {card.content}
        </p>
      ) : null}
      {card.assignedTo.length > 0 ? (
        <div className="mt-3 flex items-center gap-2">
          <div className="flex -space-x-1.5">
            {card.assignedTo.map((user) => (
              <span
                key={user.user.id}
                title={user.user.name}
                className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-[10px] font-semibold text-white"
              >
                {initials(user.user.name)}
              </span>
            ))}
          </div>
          <span className="text-xs font-medium text-black">
            {card.assignedTo.length === 1
              ? card.assignedTo[0].user.name
              : `${card.assignedTo.length} assignees`}
          </span>
        </div>
      ) : null}
    </div>
  );
}
