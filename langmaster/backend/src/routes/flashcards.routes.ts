import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/db";
import { requireAuth, AuthedRequest } from "../middleware/auth.middleware";
import { schedule } from "../services/spacedRepetition.service";

const router = Router();
router.use(requireAuth);

// GET /api/flashcards/due?languageCode=en&limit=20
router.get("/due", async (req: AuthedRequest, res, next) => {
  try {
    const languageCode = String(req.query.languageCode || "");
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const userId = req.user!.id;

    const language = await prisma.language.findUnique({ where: { code: languageCode } });
    if (!language) return res.status(404).json({ error: "Unknown language code" });

    // Words never reviewed by this user, plus words whose SRS schedule is due now.
    const dueReviews = await prisma.flashcardReview.findMany({
      where: { userId, dueAt: { lte: new Date() }, word: { languageId: language.id } },
      include: { word: true },
      take: limit,
      orderBy: { dueAt: "asc" },
    });

    const seenWordIds = dueReviews.map((r) => r.wordId);
    const remaining = limit - dueReviews.length;

    const newWords =
      remaining > 0
        ? await prisma.word.findMany({
            where: { languageId: language.id, id: { notIn: seenWordIds }, reviews: { none: { userId } } },
            take: remaining,
          })
        : [];

    res.json({
      due: dueReviews.map((r) => ({ ...r.word, srs: { easeFactor: r.easeFactor, repetitions: r.repetitions } })),
      new: newWords,
    });
  } catch (err) {
    next(err);
  }
});

const reviewSchema = z.object({
  wordId: z.string().uuid(),
  grade: z.number().int().min(0).max(5),
});

// POST /api/flashcards/review  { wordId, grade }
router.post("/review", async (req: AuthedRequest, res, next) => {
  try {
    const { wordId, grade } = reviewSchema.parse(req.body);
    const userId = req.user!.id;

    const existing = await prisma.flashcardReview.findUnique({
      where: { userId_wordId: { userId, wordId } },
    });

    const priorState = existing
      ? { easeFactor: existing.easeFactor, intervalDays: existing.intervalDays, repetitions: existing.repetitions }
      : { easeFactor: 2.5, intervalDays: 0, repetitions: 0 };

    const next_ = schedule(priorState, grade);
    const dueAt = new Date(Date.now() + next_.dueInDays * 24 * 60 * 60 * 1000);

    const result = await prisma.flashcardReview.upsert({
      where: { userId_wordId: { userId, wordId } },
      create: {
        userId,
        wordId,
        easeFactor: next_.easeFactor,
        intervalDays: next_.intervalDays,
        repetitions: next_.repetitions,
        dueAt,
        lastReviewedAt: new Date(),
      },
      update: {
        easeFactor: next_.easeFactor,
        intervalDays: next_.intervalDays,
        repetitions: next_.repetitions,
        dueAt,
        lastReviewedAt: new Date(),
      },
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
