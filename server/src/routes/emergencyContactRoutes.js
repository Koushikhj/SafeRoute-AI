
import express from "express";

import {
  addEmergencyContact,
  getEmergencyContacts,
  updateEmergencyContact,
  deleteEmergencyContact,
  setPrimaryContact,
} from "../controllers/emergencyContactController.js";

import {
  generateTelegramInvitation,
  verifyTelegramInvitation,
  revokeTelegramConsent,
} from "../controllers/telegramLinkController.js";

import { protect } from "../middleware/authMiddleware.js";

import {
  protectTelegramInternal,
} from "../middleware/telegramAuthMiddleware.js";

const router = express.Router();

// ==========================================
// 1. INTERNAL TELEGRAM ROUTES
// ==========================================

// Verify Telegram invitation
router.post(
  "/telegram/verify",
  protectTelegramInternal,
  verifyTelegramInvitation
);

// Withdraw Telegram recipient consent
router.post(
  "/telegram/revoke",
  protectTelegramInternal,
  revokeTelegramConsent
);

// ==========================================
// 2. EMERGENCY CONTACT ROUTES
// ==========================================

// Add emergency contact
router.post("/", protect, addEmergencyContact);

// Get all emergency contacts
router.get("/", protect, getEmergencyContacts);

// Update emergency contact
router.put("/:id", protect, updateEmergencyContact);

// Delete emergency contact
router.delete("/:id", protect, deleteEmergencyContact);

// Set primary emergency contact
router.patch(
  "/:id/primary",
  protect,
  setPrimaryContact
);

// ==========================================
// 3. TELEGRAM INVITATION ROUTE
// ==========================================

router.post(
  "/:id/telegram/invite",
  protect,
  generateTelegramInvitation
);

export default router;
