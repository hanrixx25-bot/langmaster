import { Router } from "express";
import { prisma } from "../config/db";
import { requireAuth, AuthedRequest } from "../middleware/auth.middleware";

const router = Router();
router.use(requireAuth);

// GET /api/dashboard  -> everything the dashboard UI needs in one call
router.get("/", async (req: AuthedRequest, res, next) => {
  try {
    const userId = req.user!.id;

    const [progress, streak, recentAttempts, dueCount] = await Promise.all([
      prisma.userLanguageProgress.findMany({ where: { userId }, include: { } }),
      prisma.streak.findUnique({ where: { userId } }),
      prisma.quizAttempt.findMany({
        where: { userId },
        orderBy: { completedAt: "desc" },
        take: 5,
      }),
      prisma.flashcardReview.count({ where: { userId, dueAt: { lte: new Date() } } }),
    ]);

    res.json({
      progress,
      streak: streak ?? { currentStreak: 0, longestStreak: 0 },
      recentAttempts,
      flashcardsDue: dueCount,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
