"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createBoardAction } from "@/app/actions/board";

export default function NewBoardForm({ userId }: { userId: string }) {
  // state to track the name
  const [name, setName] = useState("");

  //   state to track if the form is submitting
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  // handleSubmit function to create a new board
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    setIsSubmitting(true);
    try {
      const newBoard = await createBoardAction({
        name: trimmed,
        createdById: userId,
      });
      router.push(`/dashboard/${newBoard.id}`);
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-semibold text-gray-900">
          Board name
        </label>
        <Input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Product Roadmap"
        />
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Creating..." : "Create board"}
      </Button>
    </form>
  );
}
