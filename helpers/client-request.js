"use strict";

const https = require("https");
const { default: axios } = require("axios");
const { CookieJar } = require("tough-cookie");
const { wrapper } = require("axios-cookiejar-support");

const jar = new CookieJar();
const httpsAgent = new https.Agent({
  rejectUnauthorized: false,
});

const client = wrapper(
  axios.create({
    jar,
    httpsAgent,
  }),
);

module.exports = client;
