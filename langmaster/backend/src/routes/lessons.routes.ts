import { Router } from "express";
import { prisma } from "../config/db";

const router = Router();

// GET /api/languages
router.get("/languages", async (_req, res, next) => {
  try {
    const languages = await prisma.language.findMany({ orderBy: { name: "asc" } });
    res.json(languages);
  } catch (err) {
    next(err);
  }
});

// GET /api/languages/:code/courses  -> the 6 CEFR level courses for a language
router.get("/languages/:code/courses", async (req, res, next) => {
  try {
    const language = await prisma.language.findUnique({ where: { code: req.params.code } });
    if (!language) return res.status(404).json({ error: "Unknown language code" });

    const courses = await prisma.course.findMany({
      where: { languageId: language.id },
      orderBy: { order: "asc" },
      include: { _count: { select: { lessons: true } } },
    });
    res.json(courses);
  } catch (err) {
    next(err);
  }
});

// GET /api/courses/:courseId/lessons
router.get("/courses/:courseId/lessons", async (req, res, next) => {
  try {
    const lessons = await prisma.lesson.findMany({
      where: { courseId: req.params.courseId },
      orderBy: { order: "asc" },
      select: { id: true, title: true, order: true, type: true },
    });
    res.json(lessons);
  } catch (err) {
    next(err);
  }
});

// GET /api/lessons/:id  -> full lesson content + exercises
router.get("/lessons/:id", async (req, res, next) => {
  try {
    const lesson = await prisma.lesson.findUnique({
      where: { id: req.params.id },
      include: { exercises: { orderBy: { order: "asc" } }, course: { include: { language: true } } },
    });
    if (!lesson) return res.status(404).json({ error: "Lesson not found" });
    res.json(lesson);
  } catch (err) {
    next(err);
  }
});

export default router;
