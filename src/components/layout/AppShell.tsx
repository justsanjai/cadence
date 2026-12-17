import React, { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Bell,
  BookOpen,
  CalendarCheck2,
  HeartHandshake,
  Home,
  Link2,
  LogOut,
  Moon,
  Sun,
  Utensils,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { useCadenceStore } from "@/lib/store";
import { syncFromBooksGok } from "@/lib/booksSync";
import { ConnectBooksDialog } from "@/components/ConnectBooksDialog";

export function AppShell({
  theme,
  onToggleTheme,
  onLogout,
}: {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onLogout: () => void;
}) {
  const location = useLocation();
  const { state } = useCadenceStore();
  const [connectOpen, setConnectOpen] = useState(false);

  const booksConnected = Boolean(state.connections.books.token);

  // Refresh live data from books.gokgok.in on app load if connected
  useEffect(() => {
    if (!state.connections.books.token) return;
    syncFromBooksGok(state.connections.books.baseUrl, state.connections.books.token).catch(() => {
      // ignore silent background sync errors
    });
  }, []);

  const unreadInbox =
    state.mails.filter((m) => m.unread && !m.archived).length +
    state.notifications.filter((n) => !n.read).length;

  const tabs = [
    { to: "/", label: "Home", icon: Home, badge: 0 },
    { to: "/hobbies", label: "Hobbies", icon: BookOpen, badge: 0 },
    { to: "/routine", label: "Routine", icon: CalendarCheck2, badge: 0 },
    { to: "/meals", label: "Meals", icon: Utensils, badge: 0 },
    { to: "/wellness", label: "Wellness", icon: HeartHandshake, badge: 0 },
    { to: "/inbox", label: "Inbox", icon: Bell, badge: unreadInbox },
  ];

  return (
    <div className="min-h-[100dvh] bg-paper text-ink dark:bg-night dark:text-[#EDEBE6]">
      <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/85 pt-[env(safe-area-inset-top)] backdrop-blur-xl dark:border-night-line dark:bg-night/85">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-5 sm:px-8">
          <Link to="/" aria-label="Cadence home" className="shrink-0">
            <Logo size={26} />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-0.5 md:flex">
            {tabs.map(({ to, label, badge }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  cn(
                    "relative rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                    isActive
                      ? "text-ink dark:text-white"
                      : "text-ink-soft hover:text-ink dark:text-white/55 dark:hover:text-white"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {label}
                    {badge > 0 && (
                      <span className="ml-1.5 rounded-full bg-accent px-1.5 py-px text-[10px] font-semibold text-white">
                        {badge}
                      </span>
                    )}
                    {isActive && (
                      <span className="absolute inset-x-3 -bottom-[11px] h-[2px] rounded-full bg-ink dark:bg-white" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setConnectOpen(true)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition",
                booksConnected
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-line bg-surface text-ink-soft hover:text-ink dark:border-night-line dark:bg-night-raised dark:text-white/70 dark:hover:text-white"
              )}
            >
              <Link2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{booksConnected ? "books.gokgok.in synced" : "Connect books.gokgok.in"}</span>
              <span className="sm:hidden">{booksConnected ? "Synced" : "Connect"}</span>
            </button>

            <button
              onClick={onToggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Light mode" : "Dark mode"}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-ink-soft transition hover:bg-black/[0.05] hover:text-ink dark:text-white/55 dark:hover:bg-white/[0.07] dark:hover:text-white"
            >
              {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>
            <button
              onClick={onLogout}
              aria-label="Sign out"
              title="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-ink-soft transition hover:bg-black/[0.05] hover:text-ink dark:text-white/55 dark:hover:bg-white/[0.07] dark:hover:text-white"
            >
              <LogOut className="h-[17px] w-[17px]" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-28 pt-8 sm:px-8 sm:pb-20 sm:pt-10">
        <div key={location.pathname} className="animate-rise">
          <Outlet />
        </div>
      </main>

      <nav
        aria-label="Bottom navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden dark:border-night-line dark:bg-night/95"
      >
        <div className="flex items-center justify-around">
          {tabs.map(({ to, label, icon: Icon, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                cn(
                  "relative flex min-w-[54px] flex-col items-center gap-1 px-2 pb-2 pt-2.5 text-[10px] font-medium transition-colors",
                  isActive ? "text-ink dark:text-white" : "text-ink-faint dark:text-white/40"
                )
              }
            >
              <Icon className="h-5 w-5" strokeWidth={1.8} />
              <span>{label}</span>
              {badge > 0 && <span className="absolute right-3 top-1.5 h-2 w-2 rounded-full bg-accent" />}
            </NavLink>
          ))}
        </div>
      </nav>

      <ConnectBooksDialog open={connectOpen} onClose={() => setConnectOpen(false)} />
    </div>
  );
}
