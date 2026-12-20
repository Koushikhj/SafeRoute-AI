
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

import {
  createWeather,
  getWeatherByLocation,
  getAllWeather,
  getWeatherById,
  updateWeather,
  deleteWeather,
} from "../controllers/weatherController.js";

import { getLiveWeather } from "../controllers/liveWeatherController.js";

const router = express.Router();

// Live external weather API
router.get("/live", getLiveWeather);

// Existing public MongoDB routes
router.get("/", getAllWeather);
router.get("/location/:location", getWeatherByLocation);
router.get("/id/:id", getWeatherById);

// Existing admin-only MongoDB routes
router.post("/", protect, adminOnly, createWeather);
router.put("/:id", protect, adminOnly, updateWeather);
router.delete("/:id", protect, adminOnly, deleteWeather);

export default router;

