
import express from "express";
import { protect } from "../middleware/authMiddleware.js";

import {
  createSafetyScore,
  getMySafetyScores,
  getSafetyScoreById,
  getSafetyScoreByJourney,
  deleteSafetyScore,
} from "../controllers/safetyScoreController.js";

const router = express.Router();

// Protect all Safety Score APIs
router.use(protect);

router.post("/", createSafetyScore);
router.get("/my-scores", getMySafetyScores);
router.get("/journey/:journeyId", getSafetyScoreByJourney);
router.get("/:id", getSafetyScoreById);
router.delete("/:id", deleteSafetyScore);

export default router;
