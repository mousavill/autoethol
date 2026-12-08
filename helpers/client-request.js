"use strict";

const https = require("https");
const http = require("http");
const { default: axios } = require("axios");
const { CookieJar } = require("tough-cookie");
const { wrapper } = require("axios-cookiejar-support");

const jar = new CookieJar();
const httpsAgent = new https.Agent({
  rejectUnauthorized: false,
  keepAlive: true,
});
const httpAgent = new http.Agent({
  keepAlive: true,
});

const client = wrapper(
  axios.create({
    jar,
    httpsAgent,
    httpAgent,
    timeout: 15000,
  })
);

module.exports = client;
