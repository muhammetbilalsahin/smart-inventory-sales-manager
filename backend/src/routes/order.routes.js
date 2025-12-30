import express from "express";
import {
  createOrder,
  updateOrderStatus,
  getOrders,
  getOrderById,
} from "../controllers/order.controller.js";
import { protect, adminOnly } from "../middlewares/auth.middleware.js";

const router = express.Router();

/**
 * @route   POST /api/orders
 * @desc    Create new order (stock decreases)
 * @access  Protected (admin | staff)
 */
router.post("/", protect, createOrder);

/**
 * @route   GET /api/orders
 * @desc    Get all orders
 * @access  Protected (admin | staff)
 */
router.get("/", protect, getOrders);

/**
 * @route   GET /api/orders/:id
 * @desc    Get single order
 * @access  Protected (admin | staff)
 */
router.get("/:id", protect, getOrderById);

/**
 * @route   PUT /api/orders/:id/status
 * @desc    Update order status (completed / cancelled)
 * @access  Admin only
 */
router.put("/:id/status", protect, adminOnly, updateOrderStatus);

export default router;
