
import crypto from "node:crypto";

export const protectTelegramInternal = (req, res, next) => {
  const expectedSecret = process.env.TELEGRAM_INTERNAL_SECRET;
  const receivedSecret = req.get("x-telegram-internal-secret");

  // Reject requests if authentication is not configured
  if (!expectedSecret) {
    return res.status(503).json({
      success: false,
      message: "Telegram integration is unavailable",
    });
  }

  // Reject missing authentication headers
  if (!receivedSecret) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized request",
    });
  }

  const expectedBuffer = Buffer.from(expectedSecret, "utf8");
  const receivedBuffer = Buffer.from(receivedSecret, "utf8");

  // Secure secret comparison
  const isValid =
    expectedBuffer.length === receivedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

  if (!isValid) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized request",
    });
  }

  next();
};
