"use strict";

const Config = require("../../config");

module.exports = async (data) => {
  const { email: username, password } = Config.ethol || {};
  if (!data || typeof data !== "string") {
    throw new Error("Invalid to parse Form Login");
  }

  const formMatch = data.match(/<form\b[^>]*>([\s\S]*?)<\/form>/i);
  if (!formMatch) {
    throw new Error("Form login not found");
  }

  const formHtml = formMatch[1];
  const formData = {};
  const inputMatches = formHtml.match(/<input\b[^>]*>/gi) || [];

  for (const inputTag of inputMatches) {
    const nameMatch = inputTag.match(/\bname=["']([^"']*)["']/i);
    if (!nameMatch) continue;

    const name = nameMatch[1];
    const valueMatch = inputTag.match(/\bvalue=["']([^"']*)["']/i);
    formData[name] = valueMatch ? valueMatch[1] : "";
  }

  formData.username = username;
  formData.password = password;
  return formData;
};
