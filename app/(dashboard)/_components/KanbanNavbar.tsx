"use client";

import { useState } from "react";
import { Bell, History, Search, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { signOut } from "@/lib/auth-client";
import { toast } from "sonner";

const notifications = [
  {
    id: 1,
    title: "Product Roadmap Q4 updated",
    time: "2 min ago",
    unread: true,
  },
  {
    id: 2,
    title: "You have 4 tasks due today",
    time: "1 hr ago",
    unread: true,
  },
  {
    id: 3,
    title: "Marketing Campaign went LIVE",
    time: "5 hr ago",
    unread: false,
  },
];

export default function KanbanNavbar() {
  const [searchOpen, setSearchOpen] = useState(false);
  const unreadCount = notifications.filter((n) => n.unread).length;

  const router = useRouter();

  const handleSignout = async () => {
    const { error } = await signOut();
    if (error) {
      toast.error("Something went wrong. Please try again.", {
        position: "bottom-right",
      });
    } else {
      toast.success("Signed out successfully!", { position: "bottom-right" });
      router.push("/sign-in");
      router.refresh();
    }
  };

  return (
    <header className="flex h-14 w-full items-center justify-between border-b border-gray-100 bg-white px-4 md:px-6">
      {/* Left — Page title (hidden on mobile when search is open) */}
      <div
        className={cn(
          "transition-all duration-200",
          searchOpen ? "hidden sm:block" : "block",
        )}
      >
        <h1 className="text-base font-semibold text-gray-900 md:text-lg">
          Project Overview
        </h1>
      </div>

      {/* Center / Right — Search + Actions */}
      <div className="flex flex-1 items-center justify-end gap-2">
        {/* Search — expands on mobile */}
        {searchOpen ? (
          <div className="flex flex-1 items-center gap-2 sm:flex-none sm:w-72">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                autoFocus
                placeholder="Search boards, tasks..."
                className="h-9 w-full rounded-lg border-gray-200 bg-gray-50 pl-9 text-sm focus-visible:ring-blue-500"
              />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 shrink-0"
              onClick={() => setSearchOpen(false)}
            >
              <X className="h-4 w-4 text-gray-500" />
            </Button>
          </div>
        ) : (
          <>
            {/* Search button (mobile) */}
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 sm:hidden"
              onClick={() => setSearchOpen(true)}
            >
              <Search className="h-4 w-4 text-gray-500" />
              <span className="sr-only">Search</span>
            </Button>

            {/* Search input (desktop) */}
            <div className="relative hidden sm:block w-64 md:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search boards, tasks..."
                className="h-9 rounded-lg border-gray-200 bg-gray-50 pl-9 text-sm focus-visible:ring-blue-500"
              />
            </div>
          </>
        )}

        {/* History */}
        {!searchOpen && (
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-gray-500 hover:text-gray-900"
          >
            <History className="h-4 w-4" />
            <span className="sr-only">History</span>
          </Button>
        )}

        {/* Notifications */}
        {!searchOpen && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative h-9 w-9 text-gray-500 hover:text-gray-900"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-2 w-2 items-center justify-center rounded-full bg-blue-600" />
                )}
                <span className="sr-only">Notifications</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <Badge className="bg-blue-600 text-white text-[10px] px-1.5 py-0">
                    {unreadCount} new
                  </Badge>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notifications.map((n) => (
                <DropdownMenuItem
                  key={n.id}
                  className="flex flex-col items-start gap-0.5 px-3 py-2.5 cursor-pointer"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={cn(
                        "text-sm",
                        n.unread
                          ? "font-medium text-gray-900"
                          : "text-gray-500",
                      )}
                    >
                      {n.title}
                    </span>
                    {n.unread && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                    )}
                  </div>
                  <span className="text-xs text-gray-400">{n.time}</span>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem className="justify-center text-xs text-blue-600 font-medium cursor-pointer">
                View all notifications
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* Avatar / Profile */}
        {!searchOpen && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-9 w-9 rounded-full p-0 focus-visible:ring-blue-500"
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage src="/avatar.png" alt="Alex" />
                  <AvatarFallback className="bg-blue-100 text-blue-600 text-xs font-semibold">
                    AL
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>
                <p className="text-sm font-medium text-gray-900">Alex</p>
                <p className="text-xs text-gray-400">alex@example.com</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Billing</DropdownMenuItem>
              <DropdownMenuItem>Settings</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-500 focus:text-red-600"
                onClick={handleSignout}
              >
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}
