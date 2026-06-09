import { Router } from "express";
import {
  completeService,
  confirmPayment,
  forceCaptureDisputedOrder,
  openDispute,
  processPayment,
  refundDisputedOrder,
} from "../controllers/escrowController.js";
import { authenticateToken } from "../middleware/authenticateToken.js";

export const escrowRoutes = Router();

escrowRoutes.post(
  "/orders/:orderId/payment/process",
  authenticateToken,
  processPayment,
);

escrowRoutes.post(
  "/orders/:orderId/complete-service",
  authenticateToken,
  completeService,
);

escrowRoutes.post(
  "/orders/:orderId/confirm-payment",
  authenticateToken,
  confirmPayment,
);

escrowRoutes.post(
  "/orders/:orderId/dispute",
  authenticateToken,
  openDispute,
);

escrowRoutes.post(
  "/admin/orders/:orderId/refund",
  authenticateToken,
  refundDisputedOrder,
);

escrowRoutes.post(
  "/admin/orders/:orderId/force-capture",
  authenticateToken,
  forceCaptureDisputedOrder,
);
