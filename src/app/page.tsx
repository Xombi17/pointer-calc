"use client";

import { useState } from "react";
import LandingPage from "@/components/LandingPage";
import Dashboard from "@/components/Dashboard";
import PointerCalculator from "@/components/PointerCalculator";
import type { FetchDataResponse } from "@/types/contineo";

type ViewState = "LANDING" | "DASHBOARD" | "CALCULATOR";

export default function Home() {
  const [view, setView] = useState<ViewState>("LANDING");
  const [studentData, setStudentData] = useState<FetchDataResponse | null>(null);

  const handleLogin = (data: FetchDataResponse) => {
    setStudentData(data);
    setView("DASHBOARD");
  };

  const handleGuest = () => {
    setStudentData(null);
    setView("CALCULATOR");
  };

  const handleLogout = () => {
    setStudentData(null);
    setView("LANDING");
  };

  const handleCalculate = () => {
    setView("CALCULATOR");
  };

  const handleBackToDashboard = () => {
    if (studentData) {
      setView("DASHBOARD");
    } else {
      setView("LANDING");
    }
  };

  // Render Views
  if (view === "LANDING") {
    return <LandingPage onLogin={handleLogin} onGuest={handleGuest} />;
  }

  if (view === "DASHBOARD" && studentData) {
    return (
      <Dashboard
        studentData={studentData}
        onCalculate={handleCalculate}
        onLogout={handleLogout}
      />
    );
  }

  if (view === "CALCULATOR" && studentData) {
    return (
      <PointerCalculator
        studentData={studentData}
        onBack={handleBackToDashboard}
      />
    );
  }

  // Guest mode calculator (no data)
  return (
    <div className="min-h-screen bg-black text-zinc-100 flex items-center justify-center p-4">
      <div className="text-center">
        <p className="text-zinc-400">Guest mode coming soon...</p>
        <button onClick={() => setView("LANDING")} className="mt-4 text-white underline">
          Back to Login
        </button>
      </div>
    </div>
  );
}
