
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

const router = express.Router();

// Public routes
router.get("/", getAllWeather);
router.get("/location/:location", getWeatherByLocation);
router.get("/id/:id", getWeatherById);

// Admin-only routes
router.post("/", protect, adminOnly, createWeather);
router.put("/:id", protect, adminOnly, updateWeather);
router.delete("/:id", protect, adminOnly, deleteWeather);

export default router;
