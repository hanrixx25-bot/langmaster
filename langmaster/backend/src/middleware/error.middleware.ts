import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
) {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: "Validation failed", details: err.flatten() });
  }
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: err.message });
  }

  req.log?.error(err);
  const isProd = process.env.NODE_ENV === "production";
  return res.status(500).json({
    error: "Internal server error",
    ...(isProd ? {} : { detail: (err as Error)?.message, stack: (err as Error)?.stack }),
  });
}
