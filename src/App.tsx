import React, { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { ToastProvider } from "@/components/ui/primitives";
import { HomePage } from "@/pages/HomePage";
import { HobbiesPage } from "@/pages/HobbiesPage";
import { RoutinePage } from "@/pages/RoutinePage";
import { MealsPage } from "@/pages/MealsPage";
import { WellnessPage } from "@/pages/WellnessPage";
import { InboxPage } from "@/pages/InboxPage";
import { LoginPage } from "@/pages/LoginPage";
import { CadenceSession, getSavedSession, saveSession, verifyOwnerSession } from "@/lib/auth";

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
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
