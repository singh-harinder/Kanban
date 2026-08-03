"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { searchNavbarAction } from "@/app/actions/navbar";

interface SearchBarProps {
  userId: string;
  autoFocus?: boolean;
  onClose?: () => void;
  className?: string;
}

export default function SearchBar({
  userId,
  autoFocus,
  onClose,
  className,
}: SearchBarProps) {
  const router = useRouter();

  const [query, setQuery] = useState("");

  const [results, setResults] = useState<{
    boards: { id: string; name: string }[];
    cards: {
      id: string;
      title: string;
      column: { boardId: string; board: { name: string } };
    }[];
  }>({ boards: [], cards: [] });

  const [isSearching, setIsSearching] = useState(false);

  const [open, setOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Debounce: wait 300ms after the user stops typing before searching
  useEffect(() => {
    if (!query.trim()) {
      setResults({ boards: [], cards: [] });
      setOpen(false);
      return;
    }

    setIsSearching(true);
    const timeout = setTimeout(async () => {
      const data = await searchNavbarAction({ searchTerm: query, userId });
      setResults(data);
      setIsSearching(false);
      setOpen(true);
    }, 300);

    return () => clearTimeout(timeout);
  }, [query, userId]);

  // Close the dropdown when clicking outside it
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function goToBoard(boardId: string) {
    setOpen(false);
    setQuery("");
    onClose?.();
    router.push(`/dashboard/${boardId}`);
  }

  const hasResults = results.boards.length > 0 || results.cards.length > 0;

  return (
    <div ref={containerRef} className={`relative ${className ?? ""}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <Input
          autoFocus={autoFocus}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim() && setOpen(true)}
          placeholder="Search boards, tasks..."
          className="h-9 w-full rounded-lg border-gray-200 bg-gray-50 pl-9 pr-9 text-sm focus-visible:ring-blue-500"
        />
        {isSearching && (
          <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-gray-400" />
        )}
        {onClose && !isSearching && (
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-1/2 -translate-y-1/2"
          >
            <X className="h-4 w-4 text-gray-500" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-80 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
          {!hasResults && !isSearching && (
            <p className="px-4 py-3 text-sm text-gray-400">No results found.</p>
          )}

          {results.boards.length > 0 && (
            <div>
              <p className="px-4 pt-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Boards
              </p>
              {results.boards.map((board) => (
                <button
                  key={board.id}
                  type="button"
                  onClick={() => goToBoard(board.id)}
                  className="flex w-full items-center px-4 py-2 text-left text-sm text-gray-900 hover:bg-gray-50 cursor-pointer"
                >
                  {board.name}
                </button>
              ))}
            </div>
          )}

          {results.cards.length > 0 && (
            <div>
              <p className="px-4 pt-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Cards
              </p>
              {results.cards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => goToBoard(card.column.boardId)}
                  className="flex w-full flex-col items-start px-4 py-2 text-left text-sm hover:bg-gray-50 cursor-pointer"
                >
                  <span className="text-gray-900">{card.title}</span>
                  <span className="text-xs text-gray-400">
                    in {card.column.board.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
