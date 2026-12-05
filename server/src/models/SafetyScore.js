import mongoose from "mongoose";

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
      default: "low",
    },

    factors: [
      {
        name: {
          type: String,
          required: true,
        },
        impact: {
          type: Number,
          default: 0,
        },
      },
    ],

    recommendations: [
      {
        type: String,
      },
    ],

    evaluatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const SafetyScore = mongoose.model(
  "SafetyScore",
  safetyScoreSchema
);

export default SafetyScore;