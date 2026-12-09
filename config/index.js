const PATH = require("./file");
const URLS = require("./urls");
const HEADER = require("./header");

module.exports = {
  ethol: {},
  whatsapp: {
    enable: false,
  },
  telegram: {
    enable: process.env.TELEGRAM_ENABLE === "true" || Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
    token: process.env.TELEGRAM_BOT_TOKEN || "",
    chatId: process.env.TELEGRAM_CHAT_ID || "",
  },
  path: PATH,
  url: URLS,
  header: HEADER,
};
