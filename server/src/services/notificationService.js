
import EmergencyContact from "../models/EmergencyContact.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { sendTelegramNotification } from "./n8nService.js";

export const createSOSNotifications = async (sos) => {
  try {
    // Find only verified and enabled Telegram contacts
    const contacts = await EmergencyContact.find({
      user: sos.user,
      telegramVerified: true,
      telegramEnabled: true,
      telegramChatId: {
        $regex: /^[1-9]\d{0,15}$/,
      },
    });

    if (contacts.length === 0) {
      return {
        success: false,
        message: "No verified Telegram emergency contacts found",
        count: 0,
      };
    }

    // Retrieve the SOS user's name
    const user = await User.findById(sos.user)
      .select("name")
      .lean();

    const userName = user?.name || "SafeRoute AI User";

    const [longitude, latitude] =
      sos.location.coordinates;

    const locationLink =
      `https://www.google.com/maps?q=${latitude},${longitude}`;

    // Keep notifications in controlled test mode
    const emergencyMessage =
      "TEST SOS from SafeRoute AI. No emergency. No action required.";

    const message =
      `TEST ALERT - NO EMERGENCY. ` +
      `${userName} triggered a test SOS. ` +
      `${emergencyMessage} ` +
      `Location: ${locationLink}.`;

    // Avoid duplicate recipients
    const uniqueContacts = [
      ...new Map(
        contacts.map((contact) => [
          contact.telegramChatId,
          contact,
        ])
      ).values(),
    ];

    // Create individual notification history records
    const notifications = await Notification.insertMany(
      uniqueContacts.map((contact) => ({
        user: sos.user,
        sos: sos._id,
        emergencyContact: contact._id,
        recipientName: contact.name,
        recipientPhone: contact.phone,
        recipientChatId: contact.telegramChatId,
        channel: "telegram",
        message,
        status: "pending",
      }))
    );

    const processedNotifications = [];

    let sent = 0;
    let failed = 0;

    // Process multiple recipients concurrently
    await Promise.all(
      notifications.map(async (notification) => {
        let result;

        try {
          // Recheck consent immediately before sending
          const verifiedContact =
            await EmergencyContact.findOne({
              _id: notification.emergencyContact,
              user: sos.user,
              telegramVerified: true,
              telegramEnabled: true,
              telegramChatId:
                notification.recipientChatId,
            }).lean();

          if (!verifiedContact) {
            result = {
              success: false,
              message:
                "Recipient consent is no longer valid",
              providerMessageId: null,
            };
          } else {
            result = await sendTelegramNotification({
              chatId: notification.recipientChatId,
              userId: sos.user,
              contactId: notification.emergencyContact,
              userName,
              message: emergencyMessage,
              latitude,
              longitude,
              notificationId: notification._id,
              timestamp: sos.createdAt.toISOString(),
              test: true,
            });
          }
        } catch {
          result = {
            success: false,
            message: "Notification processing failed",
            providerMessageId: null,
          };
        }

        if (result.success) {
          notification.status = "sent";

          notification.providerMessageId =
            result.providerMessageId;

          notification.failureReason = null;
          notification.sentAt = new Date();

          sent++;
        } else {
          notification.status = "failed";
          notification.providerMessageId = null;
          notification.failureReason = result.message;
          notification.sentAt = null;

          failed++;
        }

        await notification.save();

        processedNotifications.push(notification);
      })
    );

    return {
      success: failed === 0 && sent > 0,
      message:
        `Telegram notifications: ${sent} sent, ` +
        `${failed} failed or unconfirmed`,
      count: processedNotifications.length,
      sent,
      failed,
      notifications: processedNotifications,
    };
  } catch (error) {
    console.error(
      "Create SOS Notifications Error:",
      error.name
    );

    throw error;
  }
};
