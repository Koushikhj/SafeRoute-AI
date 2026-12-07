
import mongoose from "mongoose";
import Journey from "../models/Journey.js";

// START A NEW JOURNEY
export const startJourney = async (req, res) => {
  try {
    const { startLocation, endLocation } = req.body || {};

    // Validate locations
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

    const journey = await Journey.create({
      user: req.user.id,
      startLocation: startLocation.trim(),
      endLocation: endLocation.trim(),
      status: "ongoing",
    });

    return res.status(201).json({
      success: true,
      message: "Journey started successfully",
      journey,
    });
  } catch (error) {
    console.error("Start Journey Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while starting journey",
    });
  }
};

// GET USER'S JOURNEYS
export const getMyJourneys = async (req, res) => {
  try {
    const journeys = await Journey.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: journeys.length,
      journeys,
    });
  } catch (error) {
    console.error("Get Journeys Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching journeys",
    });
  }
};

// COMPLETE A JOURNEY
export const completeJourney = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid journey ID",
      });
    }

    // Only ongoing journeys belonging to this user can be completed
    const journey = await Journey.findOneAndUpdate(
      {
        _id: id,
        user: req.user.id,
        status: "ongoing",
      },
      {
        $set: {
          status: "completed",
          completedAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!journey) {
      return res.status(404).json({
        success: false,
        message: "Ongoing journey not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Journey completed successfully",
      journey,
    });
  } catch (error) {
    console.error("Complete Journey Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while completing journey",
    });
  }
};
