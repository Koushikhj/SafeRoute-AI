
import mongoose from "mongoose";

const journeySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    startLocation: {
      type: String,
      required: true,
      trim: true,
    },

    endLocation: {
      type: String,
      required: true,
      trim: true,
    },

    // Route distance in kilometres
    distance: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Estimated route duration in minutes
    duration: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Selected route geometry [longitude, latitude]
    routeCoordinates: {
      type: [[Number]],
      default: [],
      validate: {
        validator: (coordinates) =>
          Array.isArray(coordinates) &&
          (
            coordinates.length === 0 ||
            (
              coordinates.length >= 2 &&
              coordinates.length <= 50000 &&
              coordinates.every(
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
            )
          ),
        message: "Invalid route coordinates",
      },
    },

    // Associated safety assessment
    safetyScore: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SafetyScore",
      default: null,
    },

    status: {
      type: String,
      enum: ["ongoing", "completed", "cancelled"],
      default: "ongoing",
    },

    startedAt: {
      type: Date,
      default: Date.now,
    },

    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Optimize user's journey history queries
journeySchema.index({ user: 1, createdAt: -1 });

const Journey = mongoose.model("Journey", journeySchema);

export default Journey;
