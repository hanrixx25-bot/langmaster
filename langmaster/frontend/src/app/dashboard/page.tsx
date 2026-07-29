"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getDashboard().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <p className="text-red-500">
        Couldn't load your dashboard ({error}). Make sure you're logged in and the API is running.
      </p>
    );
  }
  if (!data) return <p>Loading your progress…</p>;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Your Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Day Streak" value={data.streak.currentStreak} emoji="🔥" />
        <StatCard label="Longest Streak" value={data.streak.longestStreak} emoji="🏆" />
        <StatCard label="Flashcards Due" value={data.flashcardsDue} emoji="🗂️" />
        <StatCard
          label="Total XP"
          value={data.progress.reduce((sum: number, p: any) => sum + p.xp, 0)}
          emoji="⭐"
        />
      </div>

      <section>
        <h2 className="text-xl font-semibold mb-3">Language Progress</h2>
        {data.progress.length === 0 ? (
          <p className="text-slate-500">Start a lesson to begin tracking XP.</p>
        ) : (
          <div className="space-y-2">
            {data.progress.map((p: any) => (
              <div key={p.id} className="flex items-center justify-between border border-slate-200 dark:border-slate-800 rounded-xl2 px-4 py-3">
                <span>Level {p.level}</span>
                <span className="font-medium">{p.xp} XP</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-3">Recent Quiz Attempts</h2>
        {data.recentAttempts.length === 0 ? (
          <p className="text-slate-500">No quizzes taken yet.</p>
        ) : (
          <ul className="space-y-2">
            {data.recentAttempts.map((a: any) => (
              <li key={a.id} className="flex justify-between border-b border-slate-200 dark:border-slate-800 py-2">
                <span>{new Date(a.completedAt).toLocaleDateString()}</span>
                <span>{a.score}/{a.maxScore}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function StatCard({ label, value, emoji }: { label: string; value: number; emoji: string }) {
  return (
    <div className="rounded-xl2 border border-slate-200 dark:border-slate-800 p-4 text-center bg-gradient-to-br from-brand-50 to-white dark:from-slate-900 dark:to-slate-950">
      <div className="text-2xl">{emoji}</div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}
