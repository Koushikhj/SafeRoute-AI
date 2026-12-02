import express from "express";

import {
  createRoute,
  getMyRoutes,
  getRouteById,
  deleteRoute,
} from "../controllers/routeController.js";

const router = express.Router();

router.post("/", createRoute);

router.get("/my-routes", getMyRoutes);

router.get("/:id", getRouteById);

router.delete("/:id", deleteRoute);

export default router;