import mongoose from "mongoose";

const helpCentreSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: [
        "hospital",
        "police_station",
        "fire_station",
        "ambulance",
        "other",
      ],
      required: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
    },

    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },

    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Geospatial index for nearby emergency centres
helpCentreSchema.index({ location: "2dsphere" });

const HelpCentre = mongoose.model(
  "HelpCentre",
  helpCentreSchema
);

export default HelpCentre;