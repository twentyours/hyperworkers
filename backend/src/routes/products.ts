import { Router, Request, Response, NextFunction } from "express";
import { prisma } from "../utils/prisma";

export const productRouter = Router();

// GET /api/products
productRouter.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, tag, search } = req.query;

    const where: any = { isActive: true };
    if (category) where.category = category as string;
    if (tag) where.tag = tag as string;
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: "insensitive" } },
        { description: { contains: search as string, mode: "insensitive" } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        price: true,
        images: true,
        tag: true,
        category: true,
        sizes: true,
        colors: true,
        stock: true,
      },
    });

    res.json({ products });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id
productRouter.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id as string },
    });

    if (!product || !product.isActive) {
      res.status(404).json({ error: "상품을 찾을 수 없습니다." });
      return;
    }

    res.json({ product });
  } catch (err) {
    next(err);
  }
});
