"use client";

import { useState, type ElementType } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import {
  LayoutDashboard,
  KanbanSquare,
  ListTodo,
  Users,
  Bell,
  Plus,
  Search,
  Menu,
  Inbox,
  Star,
  Archive,
  LogOut,
  UserCircle,
  Filter,
  FolderKanban,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/lib/auth-client";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────────────────
interface NavItem {
  label: string;
  icon: ElementType;
  href: string;
  badge?: number | string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const mainNavItems: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { label: "Boards", icon: KanbanSquare, href: "/boards" },
  { label: "My Tasks", icon: ListTodo, href: "/tasks", badge: 12 },
];

const notificationCount = 5;

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Animated gradient logo mark */
function LogoMark() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-lg"
    >
      <div className="relative h-8 w-8 flex-shrink-0">
        <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-blue-400 via-blue-500 to-indigo-600 shadow-lg shadow-blue-500/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <FolderKanban className="h-4 w-4 text-white drop-shadow" />
        </div>
        <div className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/60 animate-pulse" />
      </div>
      <span
        className="hidden sm:block text-[17px] font-bold tracking-tight"
        style={{
          background:
            "linear-gradient(90deg, #60a5fa 0%, #818cf8 50%, #38bdf8 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        Kanban
      </span>
    </Link>
  );
}

/** Desktop primary nav links */
function DesktopNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden lg:flex items-center gap-0.5">
      {mainNavItems.map(({ label, icon: Icon, badge, href }) => {
        const isActive = pathname === href;
        return (
          <TooltipProvider key={label} delayDuration={500}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href={href}
                  className={cn(
                    "relative group flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400",
                    isActive
                      ? "text-white bg-white/15 shadow-inner"
                      : "text-blue-200/70 hover:text-white hover:bg-white/10",
                  )}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  {label}
                  {badge !== undefined && (
                    <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-bold text-white">
                      {badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-1/2 h-0.5 w-3/4 -translate-x-1/2 rounded-full bg-gradient-to-r from-blue-400 to-cyan-400" />
                  )}
                </Link>
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                className="bg-[#0d1b3e] border-blue-900/40 text-blue-100 text-xs"
              >
                {label}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        );
      })}
    </nav>
  );
}

/** Right-side action bar */
function ActionBar() {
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
    <div className="flex items-center gap-1 sm:gap-2">
      {/* Search */}
      <TooltipProvider delayDuration={400}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg text-blue-200/70 hover:text-white hover:bg-white/10"
            >
              <Search className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent
            side="bottom"
            className="bg-[#0d1b3e] border-blue-900/40 text-blue-100 text-xs"
          >
            Search (⌘K)
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {/* Filter – hidden on small screens */}
      <TooltipProvider delayDuration={400}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="hidden sm:flex h-8 w-8 rounded-lg text-blue-200/70 hover:text-white hover:bg-white/10"
            >
              <Filter className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent
            side="bottom"
            className="bg-[#0d1b3e] border-blue-900/40 text-blue-100 text-xs"
          >
            Filter
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {/* Notifications */}
      <TooltipProvider delayDuration={400}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative h-8 w-8 rounded-lg text-blue-200/70 hover:text-white hover:bg-white/10"
            >
              <Bell className="h-4 w-4" />
              {notificationCount > 0 && (
                <span className="absolute top-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 text-[8px] font-bold text-white ring-2 ring-[#0a1628]">
                  {notificationCount}
                </span>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent
            side="bottom"
            className="bg-[#0d1b3e] border-blue-900/40 text-blue-100 text-xs"
          >
            Notifications
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {/* Invite */}
      <Button
        size="sm"
        className="hidden md:flex h-8 gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-blue-100 hover:text-white border border-white/10 text-[13px] font-medium shadow-none px-3 transition-all"
      >
        <Users className="h-3.5 w-3.5" />
        Invite
      </Button>

      {/* New Task CTA */}
      <Button
        size="sm"
        className="h-8 gap-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-400 hover:to-indigo-400 text-white border-0 text-[13px] font-semibold shadow-md shadow-blue-500/30 px-3 transition-all duration-150"
      >
        <Plus className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">New Task</span>
      </Button>

      {/* Avatar / Profile */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="ml-1 flex-shrink-0 rounded-full ring-2 ring-transparent hover:ring-blue-400/60 focus:outline-none focus-visible:ring-blue-400 transition-all duration-150">
            <Avatar className="h-8 w-8">
              <AvatarImage src="https://api.dicebear.com/7.x/lorelei/svg?seed=flowboard" />
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-500 text-white text-xs font-bold">
                JD
              </AvatarFallback>
            </Avatar>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-56 border border-blue-900/40 bg-[#0d1b3e]/95 backdrop-blur-xl text-blue-50 shadow-2xl shadow-blue-950/60"
        >
          <DropdownMenuLabel className="px-3 py-2">
            <p className="text-sm font-semibold">Jane Doe</p>
            <p className="text-xs text-blue-400/70 truncate">
              jane@flowboard.io
            </p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-white/10" />
          <DropdownMenuItem
            asChild
            className="flex items-center gap-2.5 px-3 py-2 cursor-pointer focus:bg-white/10 mx-1 rounded-md text-sm"
          >
            <Link href="/profile">
              <UserCircle className="h-4 w-4 text-blue-400" /> Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            asChild
            className="flex items-center gap-2.5 px-3 py-2 cursor-pointer focus:bg-white/10 mx-1 rounded-md text-sm"
          >
            <Link href="/inbox">
              <Inbox className="h-4 w-4 text-blue-400" /> Inbox
              <Badge className="ml-auto bg-blue-500/30 text-blue-200 border-0 text-[10px] px-1.5 py-0">
                {notificationCount}
              </Badge>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            asChild
            className="flex items-center gap-2.5 px-3 py-2 cursor-pointer focus:bg-white/10 mx-1 rounded-md text-sm"
          >
            <Link href="/starred">
              <Star className="h-4 w-4 text-blue-400" /> Starred Boards
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            asChild
            className="flex items-center gap-2.5 px-3 py-2 cursor-pointer focus:bg-white/10 mx-1 rounded-md text-sm"
          >
            <Link href="/goals">
              <Target className="h-4 w-4 text-blue-400" /> My Goals
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-white/10" />
          <DropdownMenuItem
            className="flex items-center gap-2.5 px-3 py-2 cursor-pointer focus:bg-red-500/10 focus:text-red-300 text-red-400 mx-1 rounded-md text-sm"
            onClick={() => {
              handleSignout();
            }}
          >
            <LogOut className="h-4 w-4" /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** Mobile drawer navigation */
function MobileDrawer() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden h-8 w-8 rounded-lg text-blue-200/70 hover:text-white hover:bg-white/10"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>

      <SheetContent
        side="left"
        className="w-72 border-r border-blue-900/40 bg-[#0a1628]/98 backdrop-blur-2xl text-blue-50 p-0"
      >
        {/* Drawer header */}
        <SheetHeader className="px-5 pt-5 pb-4 border-b border-white/10">
          <SheetTitle className="flex items-center justify-between">
            <LogoMark />
          </SheetTitle>
        </SheetHeader>

        {/* Nav links */}
        <nav className="px-4 pt-3 space-y-0.5">
          <p className="text-[10px] uppercase tracking-widest font-semibold text-blue-400/60 mb-2 px-1">
            Navigation
          </p>
          {mainNavItems.map(({ label, icon: Icon, badge, href }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={label}
                href={href}
                onClick={() => setOpen(false)}
                className={cn(
                  "w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-gradient-to-r from-blue-600/30 to-indigo-600/20 text-white border border-blue-500/30"
                    : "text-blue-200/70 hover:text-white hover:bg-white/10",
                )}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {label}
                {badge !== undefined && (
                  <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1.5 text-[11px] font-bold text-white">
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <Separator className="bg-white/10 my-4" />

        {/* Quick actions */}
        <div className="px-4 space-y-0.5">
          <p className="text-[10px] uppercase tracking-widest font-semibold text-blue-400/60 mb-2 px-1">
            Quick Access
          </p>
          {[
            {
              label: "Inbox",
              icon: Inbox,
              href: "/inbox",
              badge: notificationCount,
            },
            { label: "Starred", icon: Star, href: "/starred" },
            { label: "Archived", icon: Archive, href: "/archived" },
            { label: "Members", icon: Users, href: "/members" },
          ].map(({ label, icon: Icon, href, badge }) => (
            <Link
              key={label}
              href={href}
              onClick={() => setOpen(false)}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-blue-200/70 hover:text-white hover:bg-white/10 transition-all"
            >
              <Icon className="h-4 w-4" />
              {label}
              {badge !== undefined && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1.5 text-[11px] font-bold text-white">
                  {badge}
                </span>
              )}
            </Link>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="absolute bottom-6 left-4 right-4">
          <Button
            asChild
            className="w-full h-10 gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-400 hover:to-indigo-400 text-white font-semibold shadow-lg shadow-blue-500/30"
          >
            <Link href="/tasks/new">
              <Plus className="h-4 w-4" />
              New Task
            </Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ─── Main Navbar ──────────────────────────────────────────────────────────────
export default function KanbanNavbar() {
  return (
    <header className="relative w-full">
      {/* Ambient glow strip at very top */}
      <div
        className="absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, #3b82f6 30%, #818cf8 60%, #38bdf8 80%, transparent 100%)",
        }}
      />

      {/* Main bar */}
      <div
        className="relative flex h-14 items-center gap-2 px-3 sm:px-4 md:px-5"
        style={{
          background:
            "linear-gradient(135deg, #071224 0%, #0c1e40 40%, #0f2355 70%, #0a1628 100%)",
          borderBottom: "1px solid rgba(59,130,246,0.18)",
          boxShadow:
            "0 4px 32px 0 rgba(10,22,60,0.7), 0 1px 0 0 rgba(99,179,246,0.06) inset",
        }}
      >
        {/* Mobile menu trigger */}
        <MobileDrawer />

        {/* Logo */}
        <LogoMark />

        {/* Separator */}
        <div className="hidden lg:block h-5 w-px bg-white/20 mx-3" />

        {/* Desktop nav */}
        <DesktopNav />

        {/* Push right */}
        <div className="flex-1" />

        {/* Actions */}
        <ActionBar />
      </div>

      {/* Subtle bottom gradient glow */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-6 opacity-30"
        style={{
          background:
            "linear-gradient(to bottom, rgba(59,130,246,0.12), transparent)",
        }}
      />
    </header>
  );
}
