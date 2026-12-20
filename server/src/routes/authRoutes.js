
import express from "express";

import {
  registerUser,
  loginUser,
  getCurrentUser,
  changePassword,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

import {
  loginLimiter,
  registerLimiter,
  passwordChangeLimiter,
} from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

// Public routes with rate limiting
router.post("/register", registerLimiter, registerUser);
router.post("/login", loginLimiter, loginUser);

// Protected routes
router.get("/me", protect, getCurrentUser);

router.put(
  "/change-password",
  protect,
  passwordChangeLimiter,
  changePassword
);

export default router;
