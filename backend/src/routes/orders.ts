import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { authMiddleware } from "../middleware/auth";

export const orderRouter = Router();

const createOrderSchema = z.object({
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().int().min(1),
    size: z.string().optional(),
    color: z.string().optional(),
  })).min(1, "주문 항목이 필요합니다."),
  address: z.string().min(1, "배송 주소를 입력하세요."),
  phone: z.string().min(1, "연락처를 입력하세요."),
});

// POST /api/orders
orderRouter.post("/", authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { items, address, phone } = createOrderSchema.parse(req.body);

    // Fetch products to calculate total
    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    });

    if (products.length !== productIds.length) {
      res.status(400).json({ error: "일부 상품을 찾을 수 없습니다." });
      return;
    }

    const productMap = new Map(products.map((p) => [p.id, p]));
    let totalAmount = 0;

    const orderItems = items.map((item) => {
      const product = productMap.get(item.productId)!;
      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;
      return {
        productId: item.productId,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        price: product.price,
      };
    });

    const order = await prisma.order.create({
      data: {
        userId: req.user!.userId,
        totalAmount,
        address,
        phone,
        items: { create: orderItems },
      },
      include: { items: { include: { product: true } } },
    });

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/my
orderRouter.get("/my", authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user!.userId },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: "desc" },
    });

    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/payment/callback
orderRouter.post("/payment/callback", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { authResultCode, authResultMsg, tid, clientId, orderId, amount, signature } = req.body;

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

    if (authResultCode !== "0000") {
      console.error("NICEPAY Auth Failed:", authResultMsg);
      return res.redirect(`${frontendUrl}/checkout/fail?error=${encodeURIComponent(authResultMsg)}`);
    }

    const secretKey = process.env.NICEPAY_SECRET_KEY || "";
    const nicepayClientId = process.env.NICEPAY_CLIENT_ID || "";
    const basicAuthToken = Buffer.from(`${nicepayClientId}:${secretKey}`).toString("base64");

    const approvalResponse = await fetch(`https://sandbox-api.nicepay.co.kr/v1/payments/${tid}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Basic ${basicAuthToken}`
      },
      body: JSON.stringify({ amount: Number(amount) })
    });

    const approvalData = await approvalResponse.json() as any;

    if (approvalData.resultCode === "0000") {
      // Payment Approved
      await prisma.order.update({
        where: { id: orderId },
        data: {
          status: "PAID",
          paymentTid: tid,
        }
      });
      return res.redirect(`${frontendUrl}/checkout/success?orderId=${orderId}`);
    } else {
      // Approval Failed
      console.error("NICEPAY Approval Failed:", approvalData.resultMsg);
      return res.redirect(`${frontendUrl}/checkout/fail?error=${encodeURIComponent(approvalData.resultMsg)}`);
    }
  } catch (err) {
    console.error("Payment Callback Error:", err);
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    res.redirect(`${frontendUrl}/checkout/fail?error=서버_오류`);
  }
});
