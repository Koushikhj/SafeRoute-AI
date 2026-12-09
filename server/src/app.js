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
app.get("/", (req, res) => {
  res.send("SafeRoute AI Backend is Running!");
});

// Middleware
app.use(cors());
app.use(express.json());

// Health check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SafeRoute AI backend is running!",
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/auth", authRoutes);

app.use("/api/incidents", apiLimiter, incidentRoutes);
app.use("/api/emergency-contacts", apiLimiter, emergencyContactRoutes);

// SOS is kept separate for dedicated emergency rate-limit handling.
app.use("/api/sos", sosRoutes);

app.use("/api/notifications", apiLimiter, notificationRoutes);
app.use("/api/journeys", apiLimiter, journeyRoutes);
app.use("/api/routes", apiLimiter, routeRoutes);
app.use("/api/help-centres", apiLimiter, helpCentreRoutes);
app.use("/api/safety-scores", apiLimiter, safetyScoreRoutes);
app.use("/api/weather", apiLimiter, weatherRoutes);

export default app;