
import mongoose from "mongoose";
import Incident from "../models/Incident.js";

const allowedCategories = [
  "accident",
  "crime",
  "road_hazard",
  "natural_disaster",
  "medical_emergency",
  "other",
];

const allowedSeverities = [
  "low",
  "medium",
  "high",
  "critical",
];

const allowedStatuses = [
  "verified",
  "resolved",
  "rejected",
];

// REPORT A NEW INCIDENT
export const createIncident = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      severity,
      coordinates,
      address,
    } = req.body;

    // Validate text fields
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid title and description are required",
      });
    }

    // Validate category
    if (
      typeof category !== "string" ||
      !allowedCategories.includes(category)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident category",
      });
    }

    // Validate severity if supplied
    if (
      severity !== undefined &&
      !allowedSeverities.includes(severity)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident severity",
      });
    }

    // Validate optional address
    if (
      address !== undefined &&
      typeof address !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Address must be a string",
      });
    }

    // Validate coordinates
    if (
      !Array.isArray(coordinates) ||
      coordinates.length !== 2
    ) {
      return res.status(400).json({
        success: false,
        message: "Coordinates must contain longitude and latitude",
      });
    }

    const [longitude, latitude] = coordinates;

    if (
      typeof longitude !== "number" ||
      typeof latitude !== "number" ||
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude) ||
      longitude < -180 ||
      longitude > 180 ||
      latitude < -90 ||
      latitude > 90
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid geographical coordinates",
      });
    }

    const incident = await Incident.create({
      title: title.trim(),
      description: description.trim(),
      category,
      severity: severity || "medium",
      location: {
        type: "Point",
        coordinates: [longitude, latitude],
      },
      address: address?.trim() || "",
      reportedBy: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Incident reported successfully",
      incident,
    });
  } catch (error) {
    console.error("Create Incident Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while reporting incident",
    });
  }
};

// GET NEARBY INCIDENTS
export const getNearbyIncidents = async (req, res) => {
  try {
    const { longitude, latitude, radius } = req.query;

    // Prevent empty or missing query parameters
    if (
      typeof longitude !== "string" ||
      !longitude.trim() ||
      typeof latitude !== "string" ||
      !latitude.trim() ||
      (radius !== undefined &&
        (typeof radius !== "string" || !radius.trim()))
    ) {
      return res.status(400).json({
        success: false,
        message: "Longitude and latitude are required",
      });
    }

    const lng = Number(longitude);
    const lat = Number(latitude);
    const maxDistance = radius === undefined ? 5000 : Number(radius);

    if (
      !Number.isFinite(lng) ||
      !Number.isFinite(lat) ||
      !Number.isFinite(maxDistance) ||
      lng < -180 ||
      lng > 180 ||
      lat < -90 ||
      lat > 90 ||
      maxDistance <= 0 ||
      maxDistance > 50000
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Provide valid coordinates and radius (maximum 50000 meters)",
      });
    }

    const incidents = await Incident.find({
      status: { $in: ["pending", "verified"] },
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [lng, lat],
          },
          $maxDistance: maxDistance,
        },
      },
    })
      .populate("reportedBy", "name")
      .limit(100);

    return res.status(200).json({
      success: true,
      count: incidents.length,
      incidents,
    });
  } catch (error) {
    console.error("Get Nearby Incidents Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching nearby incidents",
    });
  }
};

// UPDATE INCIDENT STATUS (ADMIN ONLY)
export const updateIncidentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate MongoDB ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    // Validate status
    if (
      typeof status !== "string" ||
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident status",
      });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    incident.status = status;
    await incident.save();

    return res.status(200).json({
      success: true,
      message: `Incident status updated to ${status}`,
      incident,
    });
  } catch (error) {
    console.error("Update Incident Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while updating incident status",
    });
  }
};
// GET ALL INCIDENTS (ADMIN ONLY)
export const getAllIncidents = async (req, res) => {
  try {
    const incidents = await Incident.find()
      .populate("reportedBy", "name")
      .sort({ createdAt: -1 })
      .limit(200);

    return res.status(200).json({
      success: true,
      count: incidents.length,
      incidents,
    });
  } catch (error) {
    console.error("Get All Incidents Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching all incidents",
    });
  }
};