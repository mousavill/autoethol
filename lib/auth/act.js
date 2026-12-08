"use strict";

const PrepareFormData = require("./prepare-form-data");
const Scrape = require("./scrape");
const Config = require("../../config");
const qs = require("querystring");
const { ErrorHelper } = require("../../helpers");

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
    const loginResponse = await ClientRequest(options);
    const bodyText =
      typeof loginResponse.data === "string"
        ? loginResponse.data
        : JSON.stringify(loginResponse.data || "");

    // Jika masih terdampar di halaman login CAS, berarti username/password atau lt ditolak
    if (
      bodyText.includes("Enter your NetID and Password") ||
      bodyText.includes('id="fm1"')
    ) {
      throw new Error("CAS login rejected (still on login page)");
    }

    // Jika format token lama masih ada, pakai; jika tidak, gunakan penanda sesi cookie
    if (bodyText.includes("'token', '")) {
      const token = bodyText.split("'token', '")[1].split("'")[0];
      if (token) return token;
    }

    // Verifikasi sesi aktif dengan mengecek endpoint ETHOL menggunakan cookie jar
    const checkResp = await ClientRequest({
      url: Config.url.URL_CEK_NOTIF,
      method: "GET",
      headers: Config.header || {},
      withCredentials: true,
      validateStatus: () => true,
    });

    if (checkResp.status >= 200 && checkResp.status < 300) {
      return "COOKIE_SESSION";
    }

    throw new Error(
      `Login callback finished, but session check returned status ${checkResp.status}`
    );
  } catch (error) {
    ErrorHelper(error);
    throw error;
  }
};
