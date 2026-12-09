const ClientRequest = require("./client-request");
const Config = require("../config");

module.exports = async (d) => {
  try {
    const token = Config.telegram?.token || process.env.TELEGRAM_BOT_TOKEN;
    const chatId = Config.telegram?.chatId || process.env.TELEGRAM_CHAT_ID;
    const enabled =
      Config.telegram?.enable ||
      process.env.TELEGRAM_ENABLE === "true" ||
      Boolean(token && chatId);

    if (!enabled || !token || !chatId || !d) {
      return;
    }

    const options = {
      method: "post",
      url: `https://api.telegram.org/bot${token}/sendMessage`,
      headers: {
        "Content-Type": "application/json",
      },
      data: {
        chat_id: chatId,
        text: String(d),
      },
    };

    const response = await ClientRequest(options);
    console.log("Telegram terkirim:", response.data?.ok ?? true);
  } catch (error) {
    console.error("Gagal kirim Telegram:", error.message || String(error));
    return;
  }
};
