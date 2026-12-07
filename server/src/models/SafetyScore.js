
import mongoose from "mongoose";

const factorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    impact: {
      type: Number,
      default: 0,
      min: -100,
      max: 100,
    },
  },
  {
    _id: false,
  }
);

const safetyScoreSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    journey: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Journey",
    },

    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    riskLevel: {
      type: String,
      enum: ["low", "medium", "high"],
      required: true,
    },

    factors: {
      type: [factorSchema],
      default: [],
    },

    recommendations: {
      type: [
        {
          type: String,
          trim: true,
        },
      ],
      default: [],
    },

    evaluatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Optimize safety score history queries
safetyScoreSchema.index({ user: 1, createdAt: -1 });

// Support journey-specific score lookups
safetyScoreSchema.index({ user: 1, journey: 1 });

const SafetyScore = mongoose.model(
  "SafetyScore",
  safetyScoreSchema
);

export default SafetyScore;
