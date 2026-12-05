import Route from "../models/Route.js";

// Create a new route
export const createRoute = async (req, res) => {
  try {
    const {
      startLocation,
      endLocation,
      distance,
      estimatedDuration,
      routeCoordinates,
      safetyLevel,
    } = req.body;

    const route = await Route.create({
      user: req.user.id,
      startLocation,
      endLocation,
      distance,
      estimatedDuration,
      routeCoordinates,
      safetyLevel,
    });

    res.status(201).json({
      success: true,
      message: "Route created successfully",
      route,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get user's routes
export const getMyRoutes = async (req, res) => {
  try {
    const routes = await Route.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      routes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get route by ID
export const getRouteById = async (req, res) => {
  try {
    const route = await Route.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!route) {
      return res.status(404).json({
        success: false,
        message: "Route not found",
      });
    }

    res.status(200).json({
      success: true,
      route,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete a route
export const deleteRoute = async (req, res) => {
  try {
    const route = await Route.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!route) {
      return res.status(404).json({
        success: false,
        message: "Route not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Route deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};