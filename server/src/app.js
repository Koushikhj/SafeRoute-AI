import express from "express";
import cors from "cors";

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
app.use("/api/incidents", incidentRoutes);
app.use("/api/emergency-contacts", emergencyContactRoutes);
app.use("/api/sos", sosRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/journeys", journeyRoutes);
app.use("/api/routes", routeRoutes);
app.use("/api/help-centres", helpCentreRoutes);
app.use("/api/safety-scores", safetyScoreRoutes);
app.use("/api/weather", weatherRoutes);

export default app;