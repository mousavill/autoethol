const fs = require("fs");
const path = require("path");
const writeFile = require("../helpers/write-file");

let BASE_PATH = path.resolve(__dirname, "..");

// Pastikan folder temp ada agar tidak error saat membuat file di dalamnya
const tempDir = path.join(BASE_PATH, "temp");
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

let TOKEN_PATH = (email) => {
  let filePath = `${BASE_PATH}/temp/token-${email}.txt`;

  if (!fs.existsSync(filePath)) {
    writeFile(filePath, "");
  }
  return filePath;
};

let ETHOL_CONF_PATH = (email) => {
  let filePath = `${BASE_PATH}/temp/ethol-${email}.js`;

  if (!fs.existsSync(filePath)) {
    writeFile(filePath, "");
  }
  return filePath;
};

let CREDENTIALS_PATH = BASE_PATH + "/credentials.json";
let DEBUG_PATH = BASE_PATH + "/temp/debug.log";

module.exports = {
  BASE_PATH,
  TOKEN_PATH,
  CREDENTIALS_PATH,
  ETHOL_CONF_PATH,
  DEBUG_PATH,
};
