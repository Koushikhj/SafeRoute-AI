import express from "express";

import {
  triggerSOS,
  getMySOS,
  resolveSOS,
  cancelSOS,
  getAllSOS,
} from "../controllers/sosController.js";

import { protect } from "../middleware/authMiddleware.js";
import { sosLimiter } from "../middleware/rateLimitMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";
const router = express.Router();

// All SOS routes require authentication
router.use(protect);

// Trigger a new SOS alert with dedicated rate limiting
router.post("/", sosLimiter, triggerSOS);

// Get logged-in user's SOS alerts
router.get("/", getMySOS);

// Resolve an active SOS alert
router.patch("/:id/resolve", resolveSOS);

// Cancel an active SOS alert
router.patch("/:id/cancel", cancelSOS);
// Admin: Get all users' SOS alerts
router.get("/admin/all", adminOnly, getAllSOS);

export default router;
