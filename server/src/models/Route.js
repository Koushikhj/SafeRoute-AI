import mongoose from "mongoose";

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
    },

    estimatedDuration: {
      type: Number,
      default: 0,
    },

    routeCoordinates: [
      {
        latitude: Number,
        longitude: Number,
      },
    ],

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

const Route = mongoose.model("Route", routeSchema);

export default Route;