import Journey from "../models/Journey.js";

// Start a new journey
export const startJourney = async (req, res) => {
  try {
    const { startLocation, endLocation } = req.body;

    const journey = await Journey.create({
      user: req.user.id,
      startLocation,
      endLocation,
      status: "ongoing",
      startedAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "Journey started successfully",
      journey,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get user's journeys
export const getMyJourneys = async (req, res) => {
  try {
    const journeys = await Journey.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      journeys,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Complete a journey
export const completeJourney = async (req, res) => {
  try {
    const journey = await Journey.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id,
      },
      {
        status: "completed",
        completedAt: new Date(),
      },
      { new: true, runValidators: true }
    );

    if (!journey) {
      return res.status(404).json({
        success: false,
        message: "Journey not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Journey completed successfully",
      journey,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};