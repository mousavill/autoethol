"use strict";

const PrepareFormData = require("./prepare-form-data");
const Scrape = require("./scrape");
const Config = require("../../config");
const qs = require("querystring");
const { ErrorHelper } = require("../../helpers");

function extractToken(payload) {
  if (!payload) return null;

  if (typeof payload === "object") {
    return (
      payload.token ||
      payload.access_token ||
      (payload.data && (payload.data.token || payload.data.access_token)) ||
      null
    );
  }

  const text = String(payload);

  if (text.includes("'token', '")) {
    const part = text.split("'token', '")[1];
    if (part) return part.split("'")[0];
  }

  const jsonTokenMatch = text.match(/"token"\s*:\s*"([^"]+)"/);
  if (jsonTokenMatch) return jsonTokenMatch[1];

  return null;
}

module.exports = async (ClientRequest) => {
  const html = await Scrape(ClientRequest);
  const dataObj = await PrepareFormData(html);

  delete dataObj.reset;
  const data = qs.stringify(dataObj);

  const headers = {
    ...(Config.header || {}),
    "Content-Type": "application/x-www-form-urlencoded",
  };

  const options = {
    url: Config.url.URL_LOGIN,
    method: "POST",
    data,
    headers,
    withCredentials: true,
  };

  try {
    const response = await ClientRequest(options);
    const token = extractToken(response.data);

    if (!token) {
      const preview =
        typeof response.data === "string"
          ? response.data.slice(0, 300).replace(/\s+/g, " ")
          : JSON.stringify(response.data).slice(0, 300);
      throw new Error(`Token not found in response. Preview: ${preview}`);
    }

    return token;
  } catch (error) {
    ErrorHelper(error);
    throw error;
  }
};
