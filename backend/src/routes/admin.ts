import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { authMiddleware, adminMiddleware } from "../middleware/auth";

export const adminRouter = Router();

// All admin routes require auth + admin role
adminRouter.use(authMiddleware, adminMiddleware);

// ─── Products ──────────────────────────────────────────────────

const productSchema = z.object({
  name: z.string().min(1),
  description: z.string().default(""),
  price: z.number().int().min(0),
  images: z.array(z.string()).default([]),
  sizes: z.array(z.string()).default([]),
  colors: z.array(z.string()).default([]),
  stock: z.number().int().default(0),
  tag: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  fabricInfo: z.string().nullable().optional(),
  fitGuide: z.string().nullable().optional(),
  isActive: z.boolean().default(true),
});

// GET /api/admin/products
adminRouter.get("/products", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { orderItems: true } } },
    });
    res.json({ products });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/products
adminRouter.post("/products", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = productSchema.parse(req.body);
    const product = await prisma.product.create({ data });
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/products/:id
adminRouter.put("/products/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = productSchema.partial().parse(req.body);
    const product = await prisma.product.update({
      where: { id: req.params.id as string },
      data,
    });
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/products/:id
adminRouter.delete("/products/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.product.delete({ where: { id: req.params.id as string } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ─── Orders ────────────────────────────────────────────────────

// GET /api/admin/orders
adminRouter.get("/orders", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: { include: { product: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/orders/:id
adminRouter.put("/orders/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = z.object({
      status: z.enum(["PENDING", "PAID", "SHIPPING", "DELIVERED", "CANCELLED"]),
    }).parse(req.body);

    const order = await prisma.order.update({
      where: { id: req.params.id as string },
      data: { status },
      include: { items: true },
    });
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

// ─── FAQ ───────────────────────────────────────────────────────

// GET /api/admin/faq
adminRouter.get("/faq", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const faqs = await prisma.fAQQuestion.findMany({
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ faqs });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/faq/:id
adminRouter.put("/faq/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { answer, isPublic } = z.object({
      answer: z.string().optional(),
      isPublic: z.boolean().optional(),
    }).parse(req.body);

    const faq = await prisma.fAQQuestion.update({
      where: { id: req.params.id as string },
      data: { answer, isPublic },
    });
    res.json({ faq });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/faq/:id
adminRouter.delete("/faq/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.fAQQuestion.delete({ where: { id: req.params.id as string } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ─── Stats ─────────────────────────────────────────────────────

// GET /api/admin/stats
adminRouter.get("/stats", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [totalOrders, totalRevenue, totalProducts, totalUsers, recentOrders] = await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({ _sum: { totalAmount: true }, where: { status: { in: ["PAID", "SHIPPING", "DELIVERED"] } } }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.user.count(),
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, email: true } } },
      }),
    ]);

    res.json({
      stats: {
        totalOrders,
        totalRevenue: totalRevenue._sum.totalAmount || 0,
        totalProducts,
        totalUsers,
        recentOrders,
      },
    });
  } catch (err) {
    next(err);
  }
});
