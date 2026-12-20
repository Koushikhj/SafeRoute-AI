import mongoose from "mongoose";

const weatherSchema = new mongoose.Schema(
  {
    location: {
      type: String,
      required: true,
      trim: true,
    },

    latitude: {
      type: Number,
      required: true,
    },

    longitude: {
      type: Number,
      required: true,
    },

    temperature: {
      type: Number,
      required: true,
    },

    humidity: {
      type: Number,
      default: 0,
    },

    windSpeed: {
      type: Number,
      default: 0,
    },

    weatherCondition: {
      type: String,
      required: true,
    },

    visibility: {
      type: Number,
      default: 0,
    },

    recordedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Weather = mongoose.model("Weather", weatherSchema);

export default Weather;