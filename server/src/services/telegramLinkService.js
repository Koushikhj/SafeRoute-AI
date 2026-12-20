
import crypto from "node:crypto";

// Generate a secure one-time linking token
export const generateTelegramLinkToken = () => {
  const token = crypto.randomBytes(32).toString("base64url");

  const tokenHash = hashTelegramLinkToken(token);

  // Invitation expires after 15 minutes
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  return {
    token,
    tokenHash,
    expiresAt,
  };
};

// Hash the token before storing it in MongoDB
export const hashTelegramLinkToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

// Generate Telegram bot invitation link
export const generateTelegramInviteLink = (token) => {
  const botUsername = process.env.TELEGRAM_BOT_USERNAME;

  if (!botUsername) {
    throw new Error("Telegram bot username is not configured");
  }

  return `https://t.me/${botUsername}?start=${token}`;
};
