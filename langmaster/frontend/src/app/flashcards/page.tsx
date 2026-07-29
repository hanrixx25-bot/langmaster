"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function FlashcardsPage() {
  const [queue, setQueue] = useState<any[]>([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [languageCode, setLanguageCode] = useState("en");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, [languageCode]);

  async function load() {
    setLoading(true);
    const { due, new: fresh } = await api.getDueFlashcards(languageCode, 20);
    setQueue([...due, ...fresh]);
    setIndex(0);
    setRevealed(false);
    setLoading(false);
  }

  async function grade(score: number) {
    const word = queue[index];
    await api.reviewFlashcard(word.id, score);
    setRevealed(false);
    setIndex((i) => i + 1);
  }

  const current = queue[index];

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Flashcards</h1>
        <select
          value={languageCode}
          onChange={(e) => setLanguageCode(e.target.value)}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2 py-1"
        >
          <option value="en">🇬🇧 English</option>
          <option value="ko">🇰🇷 Korean</option>
        </select>
      </div>

      {loading && <p>Loading cards…</p>}

      {!loading && !current && (
        <p className="text-slate-500">All caught up! No cards due right now. 🎉</p>
      )}

      {!loading && current && (
        <div
          onClick={() => setRevealed(true)}
          className="cursor-pointer rounded-xl2 border border-slate-200 dark:border-slate-800 p-10 text-center min-h-[220px] flex flex-col items-center justify-center gap-3"
        >
          <p className="text-3xl font-bold">{current.term}</p>
          {current.ipa && <p className="text-slate-500">{current.ipa}</p>}
          {revealed && (
            <>
              <p className="text-xl mt-2">{current.translation}</p>
              {current.exampleSentence && (
                <p className="text-sm text-slate-500 italic">{current.exampleSentence}</p>
              )}
            </>
          )}
          {!revealed && <p className="text-sm text-slate-400">Click to reveal</p>}
        </div>
      )}

      {!loading && current && revealed && (
        <div className="grid grid-cols-3 gap-2">
          <button onClick={() => grade(1)} className="rounded-xl2 bg-red-500 text-white py-2.5">
            Again
          </button>
          <button onClick={() => grade(3)} className="rounded-xl2 bg-amber-500 text-white py-2.5">
            Good
          </button>
          <button onClick={() => grade(5)} className="rounded-xl2 bg-green-600 text-white py-2.5">
            Easy
          </button>
        </div>
      )}

      {!loading && current && (
        <p className="text-center text-sm text-slate-400">
          Card {index + 1} of {queue.length}
        </p>
      )}
    </div>
  );
}
