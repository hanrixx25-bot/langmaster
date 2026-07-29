import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/db";
import { requireAuth, AuthedRequest } from "../middleware/auth.middleware";

const router = Router();
router.use(requireAuth);

const submitSchema = z.object({
  lessonId: z.string().uuid(),
  answers: z.record(z.string(), z.union([z.string(), z.array(z.string())])), // exerciseId -> answer
});

// POST /api/quiz/submit
router.post("/submit", async (req: AuthedRequest, res, next) => {
  try {
    const { lessonId, answers } = submitSchema.parse(req.body);
    const userId = req.user!.id;

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { exercises: true, course: true },
    });
    if (!lesson) return res.status(404).json({ error: "Lesson not found" });

    let score = 0;
    const maxScore = lesson.exercises.length;
    const graded = lesson.exercises.map((ex) => {
      const data = ex.data as any;
      const submitted = answers[ex.id];
      const correct = JSON.stringify(normalize(submitted)) === JSON.stringify(normalize(data.correctAnswer));
      if (correct) score += 1;
      return { exerciseId: ex.id, correct, submitted };
    });

    await prisma.quizAttempt.create({
      data: { userId, lessonId, score, maxScore, answers: graded },
    });

    // Award XP proportional to score and update streak.
    const xpEarned = score * 10;
    const languageId = lesson.course.languageId;
    await prisma.userLanguageProgress.upsert({
      where: { userId_languageId: { userId, languageId } },
      create: { userId, languageId, xp: xpEarned, level: 1 },
      update: { xp: { increment: xpEarned } },
    });

    await updateStreak(userId);

    res.json({ score, maxScore, xpEarned, graded });
  } catch (err) {
    next(err);
  }
});

function normalize(val: unknown) {
  if (Array.isArray(val)) return [...val].map(String).sort();
  return String(val).trim().toLowerCase();
}

async function updateStreak(userId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const streak = await prisma.streak.findUnique({ where: { userId } });
  if (!streak) {
    await prisma.streak.create({
      data: { userId, currentStreak: 1, longestStreak: 1, lastActiveDate: today },
    });
    return;
  }

  const last = streak.lastActiveDate ? new Date(streak.lastActiveDate) : null;
  last?.setHours(0, 0, 0, 0);

  if (last && last.getTime() === today.getTime()) return; // already counted today

  const oneDayMs = 24 * 60 * 60 * 1000;
  const isConsecutive = last && today.getTime() - last.getTime() === oneDayMs;
  const currentStreak = isConsecutive ? streak.currentStreak + 1 : 1;

  await prisma.streak.update({
    where: { userId },
    data: {
      currentStreak,
      longestStreak: Math.max(streak.longestStreak, currentStreak),
      lastActiveDate: today,
    },
  });
}

export default router;
