
import "dotenv/config";
import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const INTERNAL_SECRET = process.env.TELEGRAM_INTERNAL_SECRET;

const PORT = process.env.PORT || 5000;

const API_BASE =
  `http://127.0.0.1:${PORT}/api/emergency-contacts`;

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

let offset = 0;
let running = true;

// ==========================================
// 1. TELEGRAM API HELPER
// ==========================================

const telegramRequest = async (method, payload = {}) => {
  const response = await fetch(
    `https://api.telegram.org/bot${BOT_TOKEN}/${method}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(35000),
    }
  );

  const data = await response.json();

  if (!response.ok || !data.ok) {
    const error = new Error("Telegram API request failed");
    error.status = response.status;
    throw error;
  }

  return data.result;
};

// ==========================================
// 2. SEND TELEGRAM MESSAGE
// ==========================================

const sendMessage = async (chatId, text, extra = {}) => {
  return telegramRequest("sendMessage", {
    chat_id: chatId,
    text,
    ...extra,
  });
};

// ==========================================
// 3. INTERNAL BACKEND API
// ==========================================

const internalRequest = async (path, payload) => {
  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-telegram-internal-secret": INTERNAL_SECRET,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });

  const data = await response.json();

  return {
    ...data,
    success: response.ok && data.success === true,
  };
};

// ==========================================
// 4. HANDLE TELEGRAM MESSAGES
// ==========================================

const handleMessage = async (message) => {
  if (
    message.chat?.type !== "private" ||
    typeof message.text !== "string"
  ) {
    return;
  }

  const chatId = String(message.chat.id);
  const text = message.text.trim();

  // Withdraw consent
  if (text === "/stop") {
    const result = await internalRequest(
      "/telegram/revoke",
      {
        chatId,
        chatType: "private",
      }
    );

    await sendMessage(
      chatId,
      result.success
        ? "Telegram consent withdrawn successfully. Your existing SafeRoute AI contact links have been disabled."
        : "Unable to withdraw consent. Please try /stop again."
    );

    return;
  }

  // Handle invitation link
  if (text.startsWith("/start ")) {
    const token = text.split(/\s+/)[1];

    if (!TOKEN_PATTERN.test(token || "")) {
      await sendMessage(
        chatId,
        "Invalid invitation link. Please request a new invitation."
      );

      return;
    }

    await sendMessage(
      chatId,
      [
        "🛡️ SafeRoute AI",
        "",
        "Emergency Contact Invitation",
        "",
        "Someone has invited you to become their emergency contact.",
        "",
        "By accepting, you agree to receive SOS alerts containing their name, emergency message and GPS location.",
        "",
        "Only accept invitations from people you know.",
        "",
        "You can withdraw consent at any time using /stop.",
      ].join("\n"),
      {
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: "✅ Accept Invitation",
                callback_data: `accept:${token}`,
              },
            ],
            [
              {
                text: "❌ Decline Invitation",
                callback_data: "decline",
              },
            ],
          ],
        },
      }
    );

    return;
  }

  // Default welcome message
  await sendMessage(
    chatId,
    [
      "👋 Welcome to SafeRoute AI!",
      "",
      "This bot provides emergency SOS notifications.",
      "",
      "To become an emergency contact, open an invitation link shared by a SafeRoute AI user.",
      "",
      "Use /stop to withdraw your existing consent.",
    ].join("\n")
  );
};

// ==========================================
// 5. HANDLE INVITATION ACCEPTANCE
// ==========================================

const handleCallback = async (callback) => {
  const message = callback.message;

  if (
    !message ||
    message.chat?.type !== "private" ||
    String(callback.from?.id) !== String(message.chat.id)
  ) {
    return;
  }

  const chatId = String(message.chat.id);
  const action = callback.data || "";

  await telegramRequest("answerCallbackQuery", {
    callback_query_id: callback.id,
  }).catch(() => {});

  const removeButtons = async () => {
    await telegramRequest("editMessageReplyMarkup", {
      chat_id: chatId,
      message_id: message.message_id,
      reply_markup: {
        inline_keyboard: [],
      },
    }).catch(() => {});
  };

  // Decline invitation
  if (action === "decline") {
    await removeButtons();

    await sendMessage(
      chatId,
      "Invitation declined. No new emergency contact link has been created."
    );

    return;
  }

  if (!action.startsWith("accept:")) {
    return;
  }

  const token = action.slice("accept:".length);

  if (!TOKEN_PATTERN.test(token)) {
    await sendMessage(chatId, "Invalid invitation.");
    return;
  }

  // Verify invitation through protected backend
  const result = await internalRequest(
    "/telegram/verify",
    {
      token,
      chatId,
      consent: true,
      chatType: "private",
    }
  );

  if (!result.success) {
    await sendMessage(
      chatId,
      result.message ||
        "Unable to verify invitation. Please try again."
    );

    return;
  }

  await removeButtons();

  await sendMessage(
    chatId,
    [
      "✅ Telegram account linked successfully!",
      "",
      "You are now registered as a SafeRoute AI emergency contact.",
      "",
      "You may receive SOS notifications when alerts are enabled.",
      "",
      "Use /stop at any time to withdraw consent.",
    ].join("\n")
  );

  console.log("Telegram invitation accepted successfully");
};

// ==========================================
// 6. TELEGRAM LONG POLLING
// ==========================================

const startTelegramPolling = async () => {
  if (!BOT_TOKEN || !INTERNAL_SECRET) {
    console.error("Telegram configuration is missing");
    process.exitCode = 1;
    return;
  }

  try {
    const bot = await telegramRequest("getMe");
    const webhook = await telegramRequest("getWebhookInfo");

    if (webhook.url) {
      console.error(
        "Polling cannot start while a Telegram webhook is active"
      );
      process.exitCode = 1;
      return;
    }

    console.log("Telegram bot connected:", bot.username);
    console.log("Telegram polling service started");
    console.log("Waiting for Telegram messages...");
  } catch {
    console.error("Unable to initialize Telegram polling");
    process.exitCode = 1;
    return;
  }

  while (running) {
    try {
      const updates = await telegramRequest("getUpdates", {
        offset,
        timeout: 25,
        allowed_updates: [
          "message",
          "callback_query",
        ],
      });

      for (const update of updates) {
        if (!running) break;

        try {
          if (update.message) {
            await handleMessage(update.message);
          }

          if (update.callback_query) {
            await handleCallback(update.callback_query);
          }

          offset = update.update_id + 1;
        } catch {
          console.error(
            "Telegram update processing failed; retrying"
          );
          break;
        }
      }
    } catch (error) {
      if (error.status === 409) {
        console.error(
          "Another Telegram polling process or webhook is active"
        );
        running = false;
        process.exitCode = 1;
        break;
      }

      console.error("Telegram polling connection interrupted");
    }

    if (running) {
      await new Promise((resolve) =>
        setTimeout(resolve, 2000)
      );
    }
  }
};

// ==========================================
// 7. GRACEFUL SHUTDOWN
// ==========================================

process.on("SIGINT", () => {
  running = false;
  console.log("Stopping Telegram polling...");
});

process.on("SIGTERM", () => {
  running = false;
});

startTelegramPolling();
