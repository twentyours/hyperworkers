import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { authMiddleware } from "../middleware/auth";

export const faqRouter = Router();

const createQuestionSchema = z.object({
  question: z.string().min(5, "질문은 5자 이상 입력하세요."),
});

// GET /api/faq — public FAQ list
faqRouter.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const faqs = await prisma.fAQQuestion.findMany({
      where: { isPublic: true, answer: { not: null } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        question: true,
        answer: true,
        createdAt: true,
      },
    });

    res.json({ faqs });
  } catch (err) {
    next(err);
  }
});

// POST /api/faq — submit a question (auth optional)
faqRouter.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { question } = createQuestionSchema.parse(req.body);

    // Try to get auth user if token provided
    let userId: string | undefined;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      try {
        const { verifyAccessToken } = await import("../utils/jwt");
        const payload = verifyAccessToken(authHeader.split(" ")[1]);
        userId = payload.userId;
      } catch {
        // Ignore auth errors — allow anonymous questions
      }
    }

    const faq = await prisma.fAQQuestion.create({
      data: {
        question,
        userId: userId || null,
      },
    });

    res.status(201).json({ faq });
  } catch (err) {
    next(err);
  }
});
