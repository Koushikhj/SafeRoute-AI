import SafetyScore from "../models/SafetyScore.js";

// Create a safety score
export const createSafetyScore = async (req, res) => {
  try {
    const {
      journey,
      score,
      riskLevel,
      factors,
      recommendations
    } = req.body;

    const safetyScore = await SafetyScore.create({
      user: req.user.id,
      journey,
      score,
      riskLevel,
      factors,
      recommendations
    });

    res.status(201).json({
      success: true,
      message: "Safety score created successfully",
      safetyScore
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all safety scores of logged-in user
export const getMySafetyScores = async (req, res) => {
  try {
    const safetyScores = await SafetyScore.find({
      user: req.user.id
    })
      .populate("journey")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: safetyScores.length,
      safetyScores
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get safety score by ID
export const getSafetyScoreById = async (req, res) => {
  try {
    const safetyScore = await SafetyScore.findOne({
      _id: req.params.id,
      user: req.user.id
    }).populate("journey");

    if (!safetyScore) {
      return res.status(404).json({
        success: false,
        message: "Safety score not found"
      });
    }

    res.status(200).json({
      success: true,
      safetyScore
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get safety score by journey ID
export const getSafetyScoreByJourney = async (req, res) => {
  try {
    const safetyScore = await SafetyScore.findOne({
      journey: req.params.journeyId,
      user: req.user.id
    }).populate("journey");

    if (!safetyScore) {
      return res.status(404).json({
        success: false,
        message: "Safety score not found for this journey"
      });
    }

    res.status(200).json({
      success: true,
      safetyScore
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete a safety score
export const deleteSafetyScore = async (req, res) => {
  try {
    const safetyScore = await SafetyScore.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!safetyScore) {
      return res.status(404).json({
        success: false,
        message: "Safety score not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Safety score deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};