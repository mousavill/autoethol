"use strict";

const Config = require("../../config");
const { ErrorHelper } = require("../../helpers");

module.exports = async (ClientRequest) => {
  const options = {
    url: Config.url.URL_LOGIN,
    method: "GET",
    headers: Config.header || {},
    withCredentials: true,
    timeout: 15000,
  };

  try {
    const response = await ClientRequest(options);
    if (!response || !response.data) {
      throw new Error(
        `Empty response when scraping login page (status: ${response ? response.status : "no response"})`
      );
    }
    return typeof response.data === "string"
      ? response.data
      : JSON.stringify(response.data);
  } catch (error) {
    ErrorHelper(error);
    throw error;
  }
};
