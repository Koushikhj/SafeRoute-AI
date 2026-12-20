
import mongoose from "mongoose";
import EmergencyContact from "../models/EmergencyContact.js";

import {
  generateTelegramLinkToken,
  generateTelegramInviteLink,
  hashTelegramLinkToken,
} from "../services/telegramLinkService.js";

// ==========================================
// 1. GENERATE TELEGRAM INVITATION
// ==========================================

export const generateTelegramInvitation = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate emergency contact ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid emergency contact ID",
      });
    }

    // Generate secure invitation token
    const { token, tokenHash, expiresAt } =
      generateTelegramLinkToken();

    const invitationLink =
      generateTelegramInviteLink(token);

    // Find an unverified contact belonging to the logged-in user
    const contact = await EmergencyContact.findOneAndUpdate(
      {
        _id: id,
        user: req.user.id,
        telegramVerified: { $ne: true },
      },
      {
        $set: {
          telegramLinkTokenHash: tokenHash,
          telegramLinkExpiresAt: expiresAt,
          telegramEnabled: false,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Unverified emergency contact not found",
      });
    }

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Telegram invitation generated successfully",
      contact: {
        id: contact._id,
        name: contact.name,
        telegramVerified: contact.telegramVerified,
      },
      invitationLink,
      expiresAt,
    });
  } catch (error) {
    console.error(
      "Generate Telegram Invitation Error:",
      error.name
    );

    return res.status(500).json({
      success: false,
      message: "Unable to generate Telegram invitation",
    });
  }
};

// ==========================================
// 2. VERIFY TELEGRAM INVITATION
// ==========================================

export const verifyTelegramInvitation = async (req, res) => {
  try {
    const { token, chatId, consent, chatType } =
      req.body ?? {};

    // Only accept private Telegram conversations
    if (chatType !== "private") {
      return res.status(400).json({
        success: false,
        message: "Only private Telegram chats are supported",
      });
    }

    // Require explicit recipient consent
    if (consent !== true) {
      return res.status(400).json({
        success: false,
        message: "Recipient consent is required",
      });
    }

    // Validate invitation token
    if (
      typeof token !== "string" ||
      !/^[A-Za-z0-9_-]{43}$/.test(token)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation token",
      });
    }

    // Validate Telegram Chat ID
    if (
      typeof chatId !== "string" ||
      !/^[1-9]\d{0,15}$/.test(chatId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid Telegram Chat ID",
      });
    }

    // Hash received token
    const tokenHash = hashTelegramLinkToken(token);

    // Atomically verify and consume the invitation
    const contact = await EmergencyContact.findOneAndUpdate(
      {
        telegramLinkTokenHash: tokenHash,
        telegramLinkExpiresAt: { $gt: new Date() },
        telegramVerified: { $ne: true },
      },
      {
        $set: {
          telegramChatId: chatId,
          telegramVerified: true,
          telegramVerifiedAt: new Date(),
          telegramEnabled: true,
          telegramLinkTokenHash: null,
          telegramLinkExpiresAt: null,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    // Reject invalid, expired or previously used invitations
    if (!contact) {
      return res.status(400).json({
        success: false,
        message: "Invitation is invalid, expired or already used",
      });
    }

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Telegram account linked successfully",
      contact: {
        name: contact.name,
        telegramVerified: true,
        telegramEnabled: true,
      },
    });
  } catch (error) {
    console.error(
      "Verify Telegram Invitation Error:",
      error.name
    );

    return res.status(500).json({
      success: false,
      message: "Unable to verify Telegram invitation",
    });
  }
};

// ==========================================
// 3. REVOKE TELEGRAM CONSENT
// ==========================================

export const revokeTelegramConsent = async (req, res) => {
  try {
    const { chatId, chatType } = req.body ?? {};

    // Validate private Telegram chat
    if (
      chatType !== "private" ||
      typeof chatId !== "string" ||
      !/^[1-9]\d{0,15}$/.test(chatId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid private Telegram chat",
      });
    }

    // Disable all contact links associated with this chat
    const result = await EmergencyContact.updateMany(
      {
        telegramChatId: chatId,
      },
      {
        $set: {
          telegramEnabled: false,
          telegramVerified: false,
          telegramVerifiedAt: null,
          telegramChatId: null,
          telegramLinkTokenHash: null,
          telegramLinkExpiresAt: null,
        },
      },
      {
        runValidators: true,
      }
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Telegram consent withdrawn successfully",
      count: result.modifiedCount,
    });
  } catch (error) {
    console.error(
      "Revoke Telegram Consent Error:",
      error.name
    );

    return res.status(500).json({
      success: false,
      message: "Unable to withdraw Telegram consent",
    });
  }
};
