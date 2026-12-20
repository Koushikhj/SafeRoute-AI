
import express from "express";
import { protect } from "../middleware/authMiddleware.js";

import {
  startJourney,
  getMyJourneys,
  completeJourney,
} from "../controllers/journeyController.js";

const router = express.Router();

// Protect all journey routes
router.use(protect);

router.post("/", startJourney);
router.get("/my-journeys", getMyJourneys);
router.put("/:id/complete", completeJourney);

export default router;
