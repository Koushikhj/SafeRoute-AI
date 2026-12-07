
import mongoose from "mongoose";
import Route from "../models/Route.js";

const MAX_ROUTE_COORDINATES = 5000;

const handleRouteError = (res, error, operation) => {
  console.error(`${operation} Error:`, error);

  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid route data",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Server error while processing route",
  });
};

// CREATE A NEW ROUTE
export const createRoute = async (req, res) => {
  try {
    const {
      startLocation,
      endLocation,
      distance,
      estimatedDuration,
      routeCoordinates,
      safetyLevel,
    } = req.body ?? {};

    // Validate start and end locations
    if (
      typeof startLocation !== "string" ||
      !startLocation.trim() ||
      typeof endLocation !== "string" ||
      !endLocation.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid start and end locations are required",
      });
    }

    // Validate distance
    if (
      distance !== undefined &&
      (
        typeof distance !== "number" ||
        !Number.isFinite(distance) ||
        distance < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Distance must be a non-negative number",
      });
    }

    // Validate estimated duration
    if (
      estimatedDuration !== undefined &&
      (
        typeof estimatedDuration !== "number" ||
        !Number.isFinite(estimatedDuration) ||
        estimatedDuration < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Estimated duration must be a non-negative number",
      });
    }

    // Validate safety level
    if (
      safetyLevel !== undefined &&
      !["safe", "moderate", "risky"].includes(safetyLevel)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid safety level",
      });
    }

    // Validate route coordinates
    if (routeCoordinates !== undefined) {
      if (!Array.isArray(routeCoordinates)) {
        return res.status(400).json({
          success: false,
          message: "Route coordinates must be an array",
        });
      }

      if (routeCoordinates.length > MAX_ROUTE_COORDINATES) {
        return res.status(400).json({
          success: false,
          message: "A route cannot contain more than 5000 coordinates",
        });
      }

      const invalidCoordinates = routeCoordinates.some((point) => {
        if (
          !point ||
          !Number.isFinite(point.latitude) ||
          !Number.isFinite(point.longitude)
        ) {
          return true;
        }

        return (
          point.latitude < -90 ||
          point.latitude > 90 ||
          point.longitude < -180 ||
          point.longitude > 180
        );
      });

      if (invalidCoordinates) {
        return res.status(400).json({
          success: false,
          message: "Invalid route coordinates",
        });
      }
    }

    // Create route for authenticated user
    const route = await Route.create({
      user: req.user.id,
      startLocation: startLocation.trim(),
      endLocation: endLocation.trim(),
      distance,
      estimatedDuration,
      routeCoordinates,
      safetyLevel,
    });

    return res.status(201).json({
      success: true,
      message: "Route created successfully",
      route,
    });
  } catch (error) {
    return handleRouteError(res, error, "Create Route");
  }
};

// GET USER'S ROUTES
export const getMyRoutes = async (req, res) => {
  try {
    const routes = await Route.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: routes.length,
      routes,
    });
  } catch (error) {
    return handleRouteError(res, error, "Get My Routes");
  }
};

// GET ROUTE BY ID
export const getRouteById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid route ID",
      });
    }

    // Find route belonging to authenticated user
    const route = await Route.findOne({
      _id: id,
      user: req.user.id,
    });

    if (!route) {
      return res.status(404).json({
        success: false,
        message: "Route not found",
      });
    }

    return res.status(200).json({
      success: true,
      route,
    });
  } catch (error) {
    return handleRouteError(res, error, "Get Route By ID");
  }
};

// DELETE A ROUTE
export const deleteRoute = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid route ID",
      });
    }

    // Delete only the authenticated user's route
    const route = await Route.findOneAndDelete({
      _id: id,
      user: req.user.id,
    });

    if (!route) {
      return res.status(404).json({
        success: false,
        message: "Route not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Route deleted successfully",
    });
  } catch (error) {
    return handleRouteError(res, error, "Delete Route");
  }
};
