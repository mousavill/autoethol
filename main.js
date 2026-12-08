"use strict";

process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

require("module-alias/register");
const path = require("path");

const Config = require("@/config/index.js");

const { Presence } = require("./lib/actions");
const { ClientRequest } = require("./helpers");
const confs = require(path.join(Config.path.BASE_PATH, "credentials.js"));

const main = async () => {
  for (let configIndex = 0; configIndex < confs.length; configIndex++) {
    let config = confs[configIndex];
    Config.ethol = config.ethol;
    Config.whatsapp = config.whatsapp;

    try {
      let success_presence = await Presence(ClientRequest);
      console.log(
        `Success presence in config ${Config.ethol.email}:`,
        success_presence,
      );
    } catch (error) {
      console.error(`Error in config ${Config.ethol.email}:`, error.message);
    }
  }
};

main();
