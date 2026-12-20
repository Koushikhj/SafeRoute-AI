
import mongoose from "mongoose";

const emergencyContactSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    // Telegram account configuration
    telegramChatId: {
      type: String,
      trim: true,
      default: null,
      validate: {
        validator: (value) =>
          value === null || /^[1-9]\d{0,15}$/.test(value),
        message: "Invalid Telegram private Chat ID",
      },
    },

    telegramEnabled: {
      type: Boolean,
      default: false,
    },

    // Telegram verification status
    telegramVerified: {
      type: Boolean,
      default: false,
    },

    telegramVerifiedAt: {
      type: Date,
      default: null,
    },

    // Secure one-time invitation token
    telegramLinkTokenHash: {
      type: String,
      default: null,
      select: false,
    },

    telegramLinkExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },

    relationship: {
      type: String,
      required: true,
      enum: [
        "parent",
        "sibling",
        "friend",
        "spouse",
        "relative",
        "other",
      ],
    },

    isPrimary: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure each user has at most one primary contact
emergencyContactSchema.index(
  { user: 1, isPrimary: 1 },
  {
    unique: true,
    partialFilterExpression: { isPrimary: true },
    name: "unique_primary_contact_per_user",
  }
);

// Ensure invitation tokens are unique
emergencyContactSchema.index(
  { telegramLinkTokenHash: 1 },
  {
    unique: true,
    partialFilterExpression: {
      telegramLinkTokenHash: { $type: "string" },
    },
    name: "unique_telegram_link_token",
  }
);

const EmergencyContact = mongoose.model(
  "EmergencyContact",
  emergencyContactSchema
);

export default EmergencyContact;
