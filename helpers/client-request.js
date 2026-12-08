"use strict";

const { default: axios } = require("axios");
const { CookieJar } = require("tough-cookie");
const { wrapper } = require("axios-cookiejar-support");

const jar = new CookieJar();

const client = wrapper(
  axios.create({
    jar,
    timeout: 15000,
  }),
);

module.exports = client;
