
import express from "express";
import { protect } from "../middleware/authMiddleware.js";

import {
  calculateSafetyScore,
  getMySafetyScores,
  getSafetyScoreById,
  getSafetyScoreByJourney,
  deleteSafetyScore,
} from "../controllers/safetyScoreController.js";

const router = express.Router();

// Protect all Safety Score APIs
router.use(protect);

// Automatically calculate safety score
router.post("/calculate", calculateSafetyScore);

// Retrieve safety score history
router.get("/my-scores", getMySafetyScores);

// Retrieve journey-specific safety score
router.get("/journey/:journeyId", getSafetyScoreByJourney);

// Retrieve individual safety score
router.get("/:id", getSafetyScoreById);

// Delete safety score
router.delete("/:id", deleteSafetyScore);

export default router;
