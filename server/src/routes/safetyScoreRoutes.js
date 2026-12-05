import express from "express";

import {
  createSafetyScore,
  getMySafetyScores,
  getSafetyScoreById,
} from "../controllers/safetyScoreController.js";

const router = express.Router();

// Create a safety score
router.post("/", createSafetyScore);

// Get logged-in user's safety scores
router.get("/my-scores", getMySafetyScores);

// Get safety score by ID
router.get("/:id", getSafetyScoreById);

export default router;