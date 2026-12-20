
import mongoose from "mongoose";

const coordinateSchema = new mongoose.Schema(
  {
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180,
    },
  },
  { _id: false }
);

const routeSchema = new mongoose.Schema(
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

    distance: {
      type: Number,
      default: 0,
      min: 0,
    },

    estimatedDuration: {
      type: Number,
      default: 0,
      min: 0,
    },

    routeCoordinates: {
      type: [coordinateSchema],
      default: [],
      validate: {
        validator: (coordinates) => coordinates.length <= 5000,
        message: "A route cannot contain more than 5000 coordinates",
      },
    },

    safetyLevel: {
      type: String,
      enum: ["safe", "moderate", "risky"],
      default: "moderate",
    },
  },
  {
    timestamps: true,
  }
);

// Optimize user's route history queries
routeSchema.index({ user: 1, createdAt: -1 });

const Route = mongoose.model("Route", routeSchema);

export default Route;
