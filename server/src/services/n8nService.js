
import EmergencyContact from "../models/EmergencyContact.js";

export const sendTelegramNotification = async ({
  chatId,
  userId,
  contactId,
  userName,
  message,
  latitude,
  longitude,
  notificationId,
  timestamp,
  test = true,
}) => {
  try {
    const webhookUrl = process.env.N8N_WEBHOOK_URL;
    const webhookSecret = process.env.N8N_WEBHOOK_SECRET;

    const allowedChatId =
      process.env.N8N_ALLOWED_CHAT_ID;

    const multiRecipientEnabled =
      process.env.N8N_MULTI_RECIPIENT_ENABLED === "true";
      

    // Live notifications remain disabled
    if (process.env.N8N_TEST_MODE !== "true") {
      return {
        success: false,
        message: "Live Telegram notifications are not enabled",
        providerMessageId: null,
      };
    }

    // Always force test mode
    test = true;

    // Validate n8n configuration
    if (!webhookUrl || !webhookSecret) {
      return {
        success: false,
        message: "n8n configuration is missing",
        providerMessageId: null,
      };
    }

    // Validate Telegram Chat ID
    if (
      !chatId ||
      !/^[1-9]\d{0,15}$/.test(String(chatId))
    ) {
      return {
        success: false,
        message: "Invalid Telegram Chat ID",
        providerMessageId: null,
      };
    }

    // Preserve single-recipient restriction
    // until multi-recipient mode is explicitly enabled
    if (
      !multiRecipientEnabled &&
      (
        !allowedChatId ||
        String(chatId) !== allowedChatId.trim()
      )
    ) {
      return {
        success: false,
        message:
          "Telegram recipient is not authorized for testing",
        providerMessageId: null,
      };
    }

    // Validate recipient ownership and consent
    if (!userId || !contactId) {
      return {
        success: false,
        message: "Recipient verification details are missing",
        providerMessageId: null,
      };
    }

    const verifiedContact =
      await EmergencyContact.findOne({
        _id: contactId,
        user: userId,
        telegramChatId: String(chatId),
        telegramVerified: true,
        telegramEnabled: true,
      }).lean();

    if (!verifiedContact) {
      return {
        success: false,
        message: "Telegram recipient is not verified or enabled",
        providerMessageId: null,
      };
    }

    // Validate GPS coordinates
    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 ||
      Math.abs(longitude) > 180
    ) {
      return {
        success: false,
        message: "Invalid GPS coordinates",
        providerMessageId: null,
      };
    }

    // Send notification to n8n workflow
    const response = await fetch(webhookUrl, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        "x-saferoute-secret": webhookSecret,
      },

      body: JSON.stringify({
        notificationId: String(notificationId),
        chatId: String(chatId),
        userName,
        message,
        latitude,
        longitude,
        location: "GPS location",

        mapsUrl:
          `https://www.google.com/maps?q=${latitude},${longitude}`,

        timestamp:
          timestamp || new Date().toISOString(),

        status: "active",
        test: true,
      }),

      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return {
        success: false,
        message: `n8n returned HTTP ${response.status}`,
        providerMessageId: null,
      };
    }

    const data = await response.json();

    // Require explicit provider confirmation
    if (
      data.success !== true ||
      !data.providerMessageId
    ) {
      return {
        success: false,
        message:
          "Telegram sending could not be confirmed",
        providerMessageId: null,
      };
    }

    return {
      success: true,
      message: "Telegram notification sent successfully",
      providerMessageId: String(data.providerMessageId),
    };
  } catch (error) {
    return {
      success: false,

      message:
        error.name === "TimeoutError"
          ? "Telegram notification confirmation timed out"
          : "Unable to confirm Telegram notification",

      providerMessageId: null,
    };
  }
};
