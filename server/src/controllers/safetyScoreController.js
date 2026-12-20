
import mongoose from "mongoose";
import SafetyScore from "../models/SafetyScore.js";
import Journey from "../models/Journey.js";
import { calculateRouteSafety } from "../services/safetyScoreService.js";

const handleSafetyScoreError = (res, error, operation) => {
  console.error(`${operation} Error:`, error);

  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid safety score data",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Server error while processing safety score",
  });
};

// CREATE A SAFETY SCORE
export const createSafetyScore = async (req, res) => {
  try {
    const body = req.body ?? {};
    const {
      journey,
      score,
      factors,
      recommendations,
    } = body;

    if (
      !Number.isFinite(score) ||
      score < 0 ||
      score > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Score must be a number between 0 and 100",
      });
    }

    if (
      factors !== undefined &&
      !Array.isArray(factors)
    ) {
      return res.status(400).json({
        success: false,
        message: "Factors must be an array",
      });
    }

    if (factors?.some((factor) =>
      !factor ||
      typeof factor.name !== "string" ||
      !factor.name.trim() ||
      (factor.impact !== undefined &&
        !Number.isFinite(factor.impact))
    )) {
      return res.status(400).json({
        success: false,
        message: "Each factor must have a valid name and numeric impact",
      });
    }

    if (
      recommendations !== undefined &&
      (
        !Array.isArray(recommendations) ||
        recommendations.some(
          (item) => typeof item !== "string" || !item.trim()
        )
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Recommendations must be an array of non-empty strings",
      });
    }

    if (journey !== undefined && journey !== null && journey !== "") {
      if (!mongoose.isValidObjectId(journey)) {
        return res.status(400).json({
          success: false,
          message: "Invalid journey ID",
        });
      }

      const existingJourney = await Journey.findOne({
        _id: journey,
        user: req.user.id,
      });

      if (!existingJourney) {
        return res.status(404).json({
          success: false,
          message: "Journey not found or access denied",
        });
      }
    }

    let riskLevel;

    if (score >= 70) {
      riskLevel = "low";
    } else if (score >= 40) {
      riskLevel = "medium";
    } else {
      riskLevel = "high";
    }

    const safetyScore = await SafetyScore.create({
      user: req.user.id,
      journey: journey || undefined,
      score,
      riskLevel,
      factors,
      recommendations,
    });

    return res.status(201).json({
      success: true,
      message: "Safety score created successfully",
      safetyScore,
    });
  } catch (error) {
    return handleSafetyScoreError(
      res,
      error,
      "Create Safety Score"
    );
  }
};

// GET ALL SAFETY SCORES OF LOGGED-IN USER
export const getMySafetyScores = async (req, res) => {
  try {
    const safetyScores = await SafetyScore.find({
      user: req.user.id,
    })
      .populate("journey")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: safetyScores.length,
      safetyScores,
    });
  } catch (error) {
    return handleSafetyScoreError(
      res,
      error,
      "Get My Safety Scores"
    );
  }
};

// GET SAFETY SCORE BY ID
export const getSafetyScoreById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid safety score ID",
      });
    }

    const safetyScore = await SafetyScore.findOne({
      _id: id,
      user: req.user.id,
    }).populate("journey");

    if (!safetyScore) {
      return res.status(404).json({
        success: false,
        message: "Safety score not found",
      });
    }

    return res.status(200).json({
      success: true,
      safetyScore,
    });
  } catch (error) {
    return handleSafetyScoreError(
      res,
      error,
      "Get Safety Score By ID"
    );
  }
};

// GET SAFETY SCORE BY JOURNEY ID
export const getSafetyScoreByJourney = async (req, res) => {
  try {
    const { journeyId } = req.params;

    if (!mongoose.isValidObjectId(journeyId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid journey ID",
      });
    }

    const safetyScore = await SafetyScore.findOne({
      journey: journeyId,
      user: req.user.id,
    }).populate("journey");

    if (!safetyScore) {
      return res.status(404).json({
        success: false,
        message: "Safety score not found for this journey",
      });
    }

    return res.status(200).json({
      success: true,
      safetyScore,
    });
  } catch (error) {
    return handleSafetyScoreError(
      res,
      error,
      "Get Safety Score By Journey"
    );
  }
};

// DELETE A SAFETY SCORE
export const deleteSafetyScore = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid safety score ID",
      });
    }

    const safetyScore = await SafetyScore.findOneAndDelete({
      _id: id,
      user: req.user.id,
    });

    if (!safetyScore) {
      return res.status(404).json({
        success: false,
        message: "Safety score not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Safety score deleted successfully",
    });
  } catch (error) {
    return handleSafetyScoreError(
      res,
      error,
      "Delete Safety Score"
    );
  }
};

// AUTOMATIC ROUTE SAFETY CALCULATION
export const calculateSafetyScore = async (req, res) => {
  try {
   const {
  coordinates,
  journey,
  save = true,
} = req.body ?? {};

    // Validate optional journey ownership
    if (journey) {
      if (!mongoose.isValidObjectId(journey)) {
        return res.status(400).json({
          success: false,
          message: "Invalid journey ID",
        });
      }

      const existingJourney = await Journey.findOne({
        _id: journey,
        user: req.user.id,
      });

      if (!existingJourney) {
        return res.status(404).json({
          success: false,
          message: "Journey not found or access denied",
        });
      }
    }

    // Calculate score using backend data sources
    const result = await calculateRouteSafety(
      coordinates
    );
    // Return assessment without saving during route comparison
if (save === false) {
  return res.status(200).json({
    success: true,
    message: "Route safety score calculated successfully",
    safetyScore: {
      score: result.score,
      riskLevel: result.riskLevel,
      factors: result.factors,
      recommendations: result.recommendations,
      evaluatedAt: result.evaluatedAt,
    },
    analysis: {
      assessmentType: result.assessmentType,
      sampledPoints: result.sampledPoints,
      unavailableFactors: result.unavailableFactors,
      dataSourcesResponded:
        result.unavailableFactors.length === 0,
    },
  });
}

    // Store calculated safety score
    const safetyScore = await SafetyScore.create({
      user: req.user.id,
      journey: journey || undefined,
      score: result.score,
      riskLevel: result.riskLevel,
      factors: result.factors,
      recommendations: result.recommendations,
      evaluatedAt: result.evaluatedAt,
    });

    return res.status(201).json({
      success: true,
      message: "Route safety score calculated successfully",
      safetyScore,
      analysis: {
        assessmentType: result.assessmentType,
        sampledPoints: result.sampledPoints,
        unavailableFactors: result.unavailableFactors,
        dataSourcesResponded:
          result.unavailableFactors.length === 0,
      },
    });

  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return handleSafetyScoreError(
      res,
      error,
      "Calculate Route Safety Score"
    );
  }
};
