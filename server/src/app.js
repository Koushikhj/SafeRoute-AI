import express from "express";
import cors from "cors";
import { apiLimiter } from "./middleware/rateLimitMiddleware.js";

import authRoutes from "./routes/authRoutes.js";
import incidentRoutes from "./routes/incidentRoutes.js";
import emergencyContactRoutes from "./routes/emergencyContactRoutes.js";
import sosRoutes from "./routes/sosRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import journeyRoutes from "./routes/journeyRoutes.js";
import routeRoutes from "./routes/routeRoutes.js";
import helpCentreRoutes from "./routes/helpCentreRoutes.js";
import safetyScoreRoutes from "./routes/safetyScoreRoutes.js";
import weatherRoutes from "./routes/weatherRoutes.js";

const app = express();

// CORS middleware
app.use(cors());

// Routes requiring larger coordinate payloads.
// Apply rate limiting before parsing larger requests.

app.use(
  "/api/journeys",
  apiLimiter,
  express.json({ limit: "3mb" }),
  journeyRoutes
);

app.use(
  "/api/safety-scores",
  apiLimiter,
  express.json({ limit: "3mb" }),
  safetyScoreRoutes
);

// Default JSON limit for remaining APIs
app.use(express.json());

// Root endpoint
app.get("/", (req, res) => {
  res.send("SafeRoute AI Backend is Running!");
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SafeRoute AI backend is running!",
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use("/api/auth", authRoutes);

app.use("/api/incidents", apiLimiter, incidentRoutes);

app.use(
  "/api/emergency-contacts",
  apiLimiter,
  emergencyContactRoutes
);

// Dedicated SOS rate limiting
app.use("/api/sos", sosRoutes);

app.use("/api/notifications", apiLimiter, notificationRoutes);

app.use("/api/routes", apiLimiter, routeRoutes);

app.use("/api/help-centres", apiLimiter, helpCentreRoutes);

app.use("/api/weather", apiLimiter, weatherRoutes);

// Handle oversized requests
app.use((error, req, res, next) => {
  if (error.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Route data exceeds the allowed request size.",
    });
  }

  next(error);
});

export default app;