import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  console.error("[Error]", err.message);

  if (err instanceof ZodError) {
    res.status(400).json({
      error: "유효하지 않은 요청입니다.",
      details: err.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      })),
    });
    return;
  }

  res.status(500).json({ error: "서버 오류가 발생했습니다." });
}
