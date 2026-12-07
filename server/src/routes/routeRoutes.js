
import express from "express";
import { protect } from "../middleware/authMiddleware.js";

import {
  createRoute,
  getMyRoutes,
  getRouteById,
  deleteRoute,
} from "../controllers/routeController.js";

const router = express.Router();

// Protect all route APIs
router.use(protect);

router.post("/", createRoute);
router.get("/my-routes", getMyRoutes);
router.get("/:id", getRouteById);
router.delete("/:id", deleteRoute);

export default router;