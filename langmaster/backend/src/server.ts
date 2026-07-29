import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import pinoHttp from "pino-http";

import authRoutes from "./routes/auth.routes";
import lessonsRoutes from "./routes/lessons.routes";
import flashcardsRoutes from "./routes/flashcards.routes";
import quizRoutes from "./routes/quiz.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import { errorHandler } from "./middleware/error.middleware";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") ?? "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(pinoHttp());

// Global rate limit as a baseline; auth routes layer a stricter limit on top.
app.use(rateLimit({ windowMs: 60 * 1000, limit: 100 }));

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api", lessonsRoutes);
app.use("/api/flashcards", flashcardsRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use(errorHandler);

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => {
  console.log(`LangMaster API listening on :${port}`);
});
