import express from "express";

import {
  createHelpCentre,
  getAllHelpCentres,
  getHelpCentreById,
  getNearbyHelpCentres,
  updateHelpCentre,
  deleteHelpCentre,
} from "../controllers/helpCentreController.js";

const router = express.Router();

// Create help centre
router.post("/", createHelpCentre);

// Get all help centres
router.get("/", getAllHelpCentres);

// Get nearby help centres
router.get("/nearby", getNearbyHelpCentres);

// Get help centre by ID
router.get("/:id", getHelpCentreById);

// Update help centre
router.put("/:id", updateHelpCentre);

// Delete help centre
router.delete("/:id", deleteHelpCentre);

export default router;