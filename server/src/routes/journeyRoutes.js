import express from "express";

import {
  startJourney,
  getMyJourneys,
  completeJourney,
} from "../controllers/journeyController.js";

const router = express.Router();

// Start a new journey
router.post("/", startJourney);

// Get user's journeys
router.get("/my-journeys", getMyJourneys);

// Complete a journey
router.put("/:id/complete", completeJourney);

export default router;