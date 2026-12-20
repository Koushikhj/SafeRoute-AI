
import mongoose from "mongoose";
import Journey from "../models/Journey.js";
import SafetyScore from "../models/SafetyScore.js";
import { calculateRouteSafety } from "../services/safetyScoreService.js";

// START A NEW JOURNEY
export const startJourney = async (req, res) => {
  let session;

  try {
    const {
      startLocation,
      endLocation,
      distance = 0,
      duration = 0,
      routeCoordinates = [],
    } = req.body || {};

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

    // Validate distance and duration
    if (
      !Number.isFinite(distance) ||
      distance < 0 ||
      !Number.isFinite(duration) ||
      duration < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid route distance or duration",
      });
    }

    // Validate route coordinates
    if (
      !Array.isArray(routeCoordinates) ||
      routeCoordinates.length > 50000 ||
      (
        routeCoordinates.length !== 0 &&
        routeCoordinates.length < 2
      ) ||
      !routeCoordinates.every(
        (point) =>
          Array.isArray(point) &&
          point.length === 2 &&
          Number.isFinite(point[0]) &&
          Number.isFinite(point[1]) &&
          point[0] >= -180 &&
          point[0] <= 180 &&
          point[1] >= -90 &&
          point[1] <= 90
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid route coordinates",
      });
    }

    // Calculate safety on the backend before saving
    let assessment = null;

    if (routeCoordinates.length >= 2) {
      assessment = await calculateRouteSafety(
        routeCoordinates
      );
    }

    // Save journey and assessment together
    session = await mongoose.startSession();

    let journey;
    let safetyScore = null;

    await session.withTransaction(async () => {
      [journey] = await Journey.create(
        [
          {
            user: req.user.id,
            startLocation: startLocation.trim(),
            endLocation: endLocation.trim(),
            distance,
            duration,
            routeCoordinates,
            status: "ongoing",
          },
        ],
        { session }
      );

      // Save associated safety assessment
      if (assessment) {
        [safetyScore] = await SafetyScore.create(
          [
            {
              user: req.user.id,
              journey: journey._id,
              score: assessment.score,
              riskLevel: assessment.riskLevel,
              factors: assessment.factors,
              recommendations: assessment.recommendations,
              evaluatedAt: assessment.evaluatedAt,
            },
          ],
          { session }
        );

        journey.safetyScore = safetyScore._id;

        await journey.save({ session });
      }
    });

    return res.status(201).json({
      success: true,
      message: safetyScore
        ? "Journey and safety assessment saved successfully"
        : "Journey started successfully",
      journey,
      safetyScore,
      analysis: assessment
        ? {
            assessmentType: assessment.assessmentType,
            sampledPoints: assessment.sampledPoints,
            unavailableFactors: assessment.unavailableFactors,
            dataSourcesResponded:
              assessment.unavailableFactors.length === 0,
          }
        : null,
    });
  } catch (error) {
    console.error("Start Journey Error:", error);

    if (
      error.statusCode === 400 ||
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while starting journey",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// GET USER'S JOURNEYS
export const getMyJourneys = async (req, res) => {
  try {
    const journeys = await Journey.find({
      user: req.user.id,
    })
      .populate({
        path: "safetyScore",
        match: { user: req.user.id },
        select:
          "score riskLevel factors recommendations evaluatedAt",
      })
      .sort({ createdAt: -1 });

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
    ).populate({
      path: "safetyScore",
      match: { user: req.user.id },
      select:
        "score riskLevel factors recommendations evaluatedAt",
    });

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
