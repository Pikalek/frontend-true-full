import type { Request, Response } from "express";
import { OrderStatus, PaymentMethod, PaymentStatus, UserRole } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { paymentGateway } from "../services/paymentGateway.js";

const requireUser = (req: Request, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: "Authentication is required" });
    return null;
  }

  return req.user;
};

const getOrderId = (req: Request) => {
  const { orderId } = req.params;
  return Array.isArray(orderId) ? orderId[0] : orderId;
};

export const processPayment = async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;

  const orderId = getOrderId(req);
  const { paymentMethod } = req.body as { paymentMethod?: PaymentMethod };

  if (paymentMethod !== PaymentMethod.CARD) {
    return res.status(400).json({ message: "Escrow is available only for CARD payments" });
  }

  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      ownerId: user.userId,
      status: OrderStatus.PENDING,
    },
  });

  if (!order) {
    return res.status(404).json({ message: "Order not found or payment is not allowed" });
  }

  const authorization = await paymentGateway.authorize({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
  });

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: OrderStatus.IN_PROGRESS,
      paymentMethod: PaymentMethod.CARD,
      paymentStatus: PaymentStatus.HOLD,
      paymentGatewayRef: authorization.gatewayRef,
    },
  });

  return res.json(updatedOrder);
};

export const completeService = async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;

  const order = await prisma.order.findFirst({
    where: {
      id: getOrderId(req),
      providerId: user.userId,
      status: OrderStatus.IN_PROGRESS,
      paymentStatus: PaymentStatus.HOLD,
    },
  });

  if (!order) {
    return res.status(404).json({ message: "Order not found or completion is not allowed" });
  }

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: { status: OrderStatus.WAITING_CONFIRMATION },
  });

  return res.json(updatedOrder);
};

export const confirmPayment = async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;

  const order = await prisma.order.findFirst({
    where: {
      id: getOrderId(req),
      ownerId: user.userId,
      status: OrderStatus.WAITING_CONFIRMATION,
      paymentStatus: PaymentStatus.HOLD,
    },
  });

  if (!order) {
    return res.status(409).json({
      message: "Capture is allowed only for orders in WAITING_CONFIRMATION with HOLD payment",
    });
  }

  if (!order.paymentGatewayRef) {
    return res.status(409).json({ message: "Payment authorization is missing" });
  }

  const capture = await paymentGateway.capture(order.paymentGatewayRef);

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: OrderStatus.COMPLETED,
      paymentStatus: PaymentStatus.CAPTURED,
      paymentGatewayRef: capture.gatewayRef,
    },
  });

  return res.json(updatedOrder);
};

export const openDispute = async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;

  const order = await prisma.order.findFirst({
    where: {
      id: getOrderId(req),
      OR: [{ ownerId: user.userId }, { providerId: user.userId }],
      status: {
        in: [OrderStatus.IN_PROGRESS, OrderStatus.WAITING_CONFIRMATION],
      },
    },
  });

  if (!order) {
    return res.status(404).json({ message: "Order not found or dispute is not allowed" });
  }

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: { status: OrderStatus.DISPUTED },
  });

  return res.json(updatedOrder);
};

export const refundDisputedOrder = async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;

  if (user.role !== UserRole.ADMIN) {
    return res.status(403).json({ message: "Only administrator can refund disputed orders" });
  }

  const order = await prisma.order.findFirst({
    where: {
      id: getOrderId(req),
      status: OrderStatus.DISPUTED,
      paymentStatus: PaymentStatus.HOLD,
    },
  });

  if (!order) {
    return res.status(404).json({ message: "Disputed order with HOLD payment not found" });
  }

  if (order.paymentGatewayRef) {
    await paymentGateway.refund(order.paymentGatewayRef);
  }

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: { paymentStatus: PaymentStatus.REFUNDED },
  });

  return res.json(updatedOrder);
};

export const forceCaptureDisputedOrder = async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;

  if (user.role !== UserRole.ADMIN) {
    return res.status(403).json({ message: "Only administrator can force capture disputed orders" });
  }

  const order = await prisma.order.findFirst({
    where: {
      id: getOrderId(req),
      status: OrderStatus.DISPUTED,
      paymentStatus: PaymentStatus.HOLD,
    },
  });

  if (!order) {
    return res.status(404).json({ message: "Disputed order with HOLD payment not found" });
  }

  if (!order.paymentGatewayRef) {
    return res.status(409).json({ message: "Payment authorization is missing" });
  }

  const capture = await paymentGateway.capture(order.paymentGatewayRef);

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: OrderStatus.COMPLETED,
      paymentStatus: PaymentStatus.CAPTURED,
      paymentGatewayRef: capture.gatewayRef,
    },
  });

  return res.json(updatedOrder);
};
