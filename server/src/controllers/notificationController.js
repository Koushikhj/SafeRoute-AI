
import Notification from "../models/Notification.js";
import { sendMockSMS } from "../services/mockSmsService.js";

// ==========================================
// 1. GET MY NOTIFICATIONS
// GET /api/notifications
// ==========================================
export const getMyNotifications = async (req, res) => {
  try {
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    // Retrieve notifications belonging to logged-in user
    const notifications = await Notification.find({
      user: req.user.id,
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select(
        "sos emergencyContact recipientName recipientPhone channel message status providerMessageId failureReason sentAt createdAt"
      )
      .lean();

    const totalNotifications =
      await Notification.countDocuments({
        user: req.user.id,
      });

    return res.status(200).json({
      success: true,
      count: notifications.length,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalNotifications / limit),
        totalNotifications,
        limit,
      },
      notifications,
    });
  } catch (error) {
    console.error("Get Notifications Error:", error.name);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch notification history",
    });
  }
};

// ==========================================
// 2. RETRY LEGACY PENDING NOTIFICATIONS
// POST /api/notifications/retry
// ==========================================
export const retryPendingNotifications = async (req, res) => {
  try {
    // Only process legacy pending SMS notifications.
    // Never process Telegram notifications using mock SMS.
    const pendingNotifications = await Notification.find({
      user: req.user.id,
      status: "pending",
      channel: "sms",
    })
      .sort({ createdAt: 1 })
      .limit(50);

    if (pendingNotifications.length === 0) {
      return res.status(200).json({
        success: true,
        message:
          "No pending legacy SMS notifications found. " +
          "Automatic Telegram retries are disabled.",
        processed: 0,
        simulated: 0,
        failed: 0,
      });
    }

    let simulated = 0;
    let failed = 0;

    for (const notification of pendingNotifications) {
      const result = await sendMockSMS({
        to: notification.recipientPhone,
        message: notification.message,
      });

      if (result.success) {
        notification.status = "simulated";

        notification.providerMessageId =
          result.providerMessageId;

        notification.failureReason = null;
        notification.sentAt = null;

        simulated++;
      } else {
        notification.status = "failed";
        notification.failureReason = result.message;
        notification.providerMessageId = null;
        notification.sentAt = null;

        failed++;
      }

      await notification.save();
    }

    return res.status(200).json({
      success: true,
      message:
        "Legacy SMS processing completed. " +
        "Automatic Telegram retries are disabled.",
      processed: pendingNotifications.length,
      simulated,
      failed,
    });
  } catch (error) {
    console.error(
      "Retry Notifications Error:",
      error.name
    );

    return res.status(500).json({
      success: false,
      message: "Failed to process pending notifications",
    });
  }
};

// ==========================================
// 3. GET NOTIFICATION STATISTICS
// GET /api/notifications/stats
// ==========================================
export const getNotificationStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const [
      total,
      pending,
      simulated,
      sent,
      failed,
    ] = await Promise.all([
      Notification.countDocuments({
        user: userId,
      }),

      Notification.countDocuments({
        user: userId,
        status: "pending",
      }),

      Notification.countDocuments({
        user: userId,
        status: "simulated",
      }),

      Notification.countDocuments({
        user: userId,
        status: "sent",
      }),

      Notification.countDocuments({
        user: userId,
        status: "failed",
      }),
    ]);

    return res.status(200).json({
      success: true,
      message:
        "Notification statistics retrieved successfully",
      statistics: {
        total,
        pending,
        simulated,
        sent,
        failed,
      },
    });
  } catch (error) {
    console.error(
      "Notification Statistics Error:",
      error.name
    );

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve notification statistics",
    });
  }
};
