"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function HomePage() {
  const [languages, setLanguages] = useState<any[]>([]);

  useEffect(() => {
    api.getLanguages().then(setLanguages).catch(() => setLanguages([]));
  }, []);

  return (
    <div className="space-y-16">
      <section className="text-center py-16">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
          Learn Languages for Free.
          <br />
          <span className="text-brand-600">Learn Without Limits.</span>
        </h1>
        <p className="mt-4 text-lg text-slate-500 max-w-xl mx-auto">
          Real lessons, vocabulary, grammar, and quizzes across 11 languages — built to actually
          be free, not free-with-a-paywall.
        </p>
        <div className="mt-8 flex gap-4 justify-center">
          <a href="/register" className="rounded-xl2 bg-brand-600 text-white px-6 py-3 font-medium hover:bg-brand-700">
            Start learning
          </a>
          <a href="/login" className="rounded-xl2 border border-slate-300 dark:border-slate-700 px-6 py-3 font-medium">
            Log in
          </a>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6 text-center">Choose your language</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {languages.length === 0 && (
            <p className="col-span-full text-center text-slate-400">
              Connect the API to see live languages (run the backend + seed script).
            </p>
          )}
          {languages.map((lang) => (
            <div
              key={lang.id}
              className="rounded-xl2 border border-slate-200 dark:border-slate-800 p-5 text-center hover:shadow-md transition"
            >
              <div className="text-4xl mb-2">{lang.flagEmoji}</div>
              <div className="font-medium">{lang.name}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
