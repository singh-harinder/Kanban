"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { BoardColumn } from "@/types/board";

interface EditColumnSheetProps {
  open: boolean;
  column: BoardColumn | null;
  onOpenChange: (open: boolean) => void;
  onSave: (columnId: string, name: string) => void;
  onDelete: (columnId: string) => void;
}

export default function EditColumnSheet({
  open,
  column,
  onOpenChange,
  onSave,
  onDelete,
}: EditColumnSheetProps) {
  const [name, setName] = useState("");

  useEffect(() => {
    if (column) {
      setName(column.name);
    }
  }, [column]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!column) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave(column.id, trimmed);
  }

  function handleDeleteConfirm() {
    if (!column) return;
    onDelete(column.id);
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Edit column</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-black">Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Column name"
              className="border-blue-200"
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="mr-1.5 h-4 w-4" />
                  Delete column
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this column?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action can't be undone. This will permanently delete "
                    {column?.name}" and all cards inside it.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteConfirm}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Save changes</Button>
            </div>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
