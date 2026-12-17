import React, { Suspense, lazy, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ToastProvider } from "@/components/ui/primitives";
import { LoginPage } from "@/pages/LoginPage";
import { CadenceSession, getSavedSession, saveSession, verifyOwnerSession } from "@/lib/auth";

const AppShell = lazy(() => import("@/components/layout/AppShell").then((m) => ({ default: m.AppShell })));
const HomePage = lazy(() => import("@/pages/HomePage").then((m) => ({ default: m.HomePage })));
const HobbiesPage = lazy(() => import("@/pages/HobbiesPage").then((m) => ({ default: m.HobbiesPage })));
const RoutinePage = lazy(() => import("@/pages/RoutinePage").then((m) => ({ default: m.RoutinePage })));
const MealsPage = lazy(() => import("@/pages/MealsPage").then((m) => ({ default: m.MealsPage })));
const WellnessPage = lazy(() => import("@/pages/WellnessPage").then((m) => ({ default: m.WellnessPage })));
const InboxPage = lazy(() => import("@/pages/InboxPage").then((m) => ({ default: m.InboxPage })));

export function App() {
  const [session, setSession] = useState<CadenceSession | null>(() => getSavedSession());
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      return localStorage.getItem("cadence_theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem("cadence_theme", theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    if (!session) return;
    verifyOwnerSession(session).then((verified) => {
      if (!verified) setSession(null);
    });
  }, []);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  const handleLogout = () => {
    saveSession(null);
    setSession(null);
  };

  if (!session) {
    return (
      <ToastProvider>
        <LoginPage onSuccess={(s) => setSession(s)} />
      </ToastProvider>
    );
  }

  return (
    <ToastProvider>
      <BrowserRouter>
        <Suspense fallback={<div className="min-h-[100dvh] bg-paper dark:bg-night" />}>
          <Routes>
            <Route element={<AppShell theme={theme} onToggleTheme={toggleTheme} onLogout={handleLogout} />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/hobbies" element={<HobbiesPage />} />
              <Route path="/routine" element={<RoutinePage />} />
              <Route path="/meals" element={<MealsPage />} />
              <Route path="/wellness" element={<WellnessPage />} />
              <Route path="/inbox" element={<InboxPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
