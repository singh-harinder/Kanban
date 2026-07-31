"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Trello,
  Users,
  BarChart2,
  Settings,
  HelpCircle,
  LogOut,
  Plus,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { signOut } from "@/lib/auth-client";
import { toast } from "sonner";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Boards", href: "/boards", icon: Trello },
  { label: "Team", href: "/team", icon: Users },
  { label: "Analytics", href: "/analytics", icon: BarChart2 },
  { label: "Settings", href: "/settings", icon: Settings },
];

const bottomItems = [{ label: "Help", href: "/help", icon: HelpCircle }];

// ─── Shared sidebar content ───────────────────────────────────────────────────
function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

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
    <div className="flex h-full flex-col px-3 py-5">
      {/* Logo */}
      <div className="mb-8 px-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
            <Trello className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold leading-none tracking-tight text-gray-900">
              Kanban Pro
            </p>
            <p className="mt-0.5 text-[10px] font-medium uppercase tracking-widest text-gray-400">
              Fluid Architect
            </p>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <nav className="flex flex-1 flex-col gap-0.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                isActive
                  ? "text-blue-600"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900",
              )}
            >
              {isActive && (
                <span className="absolute right-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-l-full bg-blue-600" />
              )}
              <item.icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0 transition-colors",
                  isActive
                    ? "text-blue-600"
                    : "text-gray-400 group-hover:text-gray-600",
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* New Project Button */}
      <div className="my-4 px-1">
        <Button className="w-full gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>

      <Separator className="mb-3 bg-gray-100" />

      {/* Bottom Nav */}
      <nav className="flex flex-col gap-0.5">
        {bottomItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-500 transition-all hover:bg-gray-50 hover:text-gray-900"
          >
            <item.icon className="h-[18px] w-[18px] shrink-0 text-gray-400 group-hover:text-gray-600" />
            <span>{item.label}</span>
          </Link>
        ))}

        <button className="group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-500 transition-all hover:bg-red-50 hover:text-red-600">
          <LogOut className="h-[18px] w-[18px] shrink-0 text-gray-400 group-hover:text-red-500" />
          <span onClick={handleSignout}>Logout</span>
        </button>
      </nav>
    </div>
  );
}

// ─── Mobile top bar with hamburger ───────────────────────────────────────────
function MobileHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="flex h-14 items-center justify-between border-b border-gray-100 bg-white px-4 md:hidden">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600">
          <Trello className="h-3.5 w-3.5 text-white" />
        </div>
        <p className="text-sm font-bold tracking-tight text-gray-900">
          Kanban Pro
        </p>
      </div>

      {/* Hamburger via Sheet */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Menu className="h-5 w-5 text-gray-600" />
            <span className="sr-only">Open menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[230px] p-0">
          <SidebarContent onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </header>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
export function Sidebar() {
  return (
    <>
      {/* Mobile: top bar with hamburger drawer */}
      <MobileHeader />

      {/* Desktop: always-visible sidebar */}
      <aside className="hidden h-screen w-[230px] shrink-0 flex-col border-r border-gray-100 bg-white md:flex">
        <SidebarContent />
      </aside>
    </>
  );
}
