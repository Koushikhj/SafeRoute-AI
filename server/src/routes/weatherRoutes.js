import express from "express";

import {
  createWeather,
  getWeatherByLocation,
  getAllWeather
} from "../controllers/weatherController.js";

const router = express.Router();

// Save weather information
router.post("/", createWeather);

// Get weather by location
router.get("/:location", getWeatherByLocation);

// Get all weather records
router.get("/", getAllWeather);

export default router;