
import express from "express";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

import {
  createHelpCentre,
  getAllHelpCentres,
  getHelpCentreById,
  getNearbyHelpCentres,
  updateHelpCentre,
  deleteHelpCentre,
} from "../controllers/helpCentreController.js";

import {
  getLiveHelpCentres,
} from "../controllers/liveHelpCentreController.js";

const router = express.Router();

// Public routes
router.get("/", getAllHelpCentres);
router.get("/nearby", getNearbyHelpCentres);

// Live OpenStreetMap Help Centres
router.get("/live", getLiveHelpCentres);

router.get("/:id", getHelpCentreById);

// Admin-only routes
router.post("/", protect, adminOnly, createHelpCentre);
router.put("/:id", protect, adminOnly, updateHelpCentre);
router.delete("/:id", protect, adminOnly, deleteHelpCentre);

export default router;