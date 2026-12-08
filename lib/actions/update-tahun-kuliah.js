"use strict";

const Config = require("../../config");
const { ErrorHelper } = require("../../helpers");
const WriteFile = require("../../helpers/write-file");

function detectSemesterFromDate(date = new Date()) {
  const month = date.getMonth() + 1; // 1 - 12
  const year = date.getFullYear();

  // Semester Gasal umumnya mulai sekitar Agustus/September, Genap sekitar Februari/Maret
  if (month >= 8) {
    return {
      tahun_aktif: year,
      semester_aktif: 1,
    };
  }
  if (month <= 1) {
    return {
      tahun_aktif: year - 1,
      semester_aktif: 1,
    };
  }
  return {
    tahun_aktif: year - 1,
    semester_aktif: 2,
  };
}

module.exports = async (ClientRequest, token) => {
  if (token && token !== "COOKIE_SESSION") {
    try {
      ClientRequest.defaults.jar.setCookieSync(
        `token=${token}; Path=/; Secure;`,
        Config.url.BASE_URL,
      );
    } catch (_) {
      // Abaikan jika cookie sudah diatur otomatis oleh jar saat redirect callback
    }
  }

  const headers = {
    ...(Config.header || {}),
    ...(token && token !== "COOKIE_SESSION" ? { token } : {}),
  };

  const fallbackPeriod = detectSemesterFromDate();
  let tahunAktif = fallbackPeriod.tahun_aktif;
  let semesterAktif = fallbackPeriod.semester_aktif;
  let userData = { nomor: "" };

  try {
    const notifResp = await ClientRequest({
      url: Config.url.URL_CEK_NOTIF,
      method: "GET",
      headers,
      withCredentials: true,
      validateStatus: () => true,
    });

    if (notifResp && typeof notifResp.data === "object" && notifResp.data !== null) {
      if (notifResp.data.tahun_aktif) tahunAktif = notifResp.data.tahun_aktif;
      if (notifResp.data.semester_aktif) semesterAktif = notifResp.data.semester_aktif;
      if (notifResp.data.user && notifResp.data.user.nomor) {
        userData = notifResp.data.user;
      }
    }
  } catch (error) {
    ErrorHelper(error);
  }

  // Coba ambil daftar kuliah untuk tahun/semester terdeteksi; jika kosong, coba tahun sebelumnya
  const candidateYears = [tahunAktif, tahunAktif - 1];
  const candidateSemesters = semesterAktif === 1 ? [1, 2] : [2, 1];
  let foundPeriod = false;

  for (const yr of candidateYears) {
    for (const sem of candidateSemesters) {
      try {
        const urlKuliah = Config.url.URL_LIST_MATAKULIAH
          .replace("{tahun_aktif}", yr)
          .replace("{semester_aktif}", sem);

        const resp = await ClientRequest({
          url: urlKuliah,
          method: "GET",
          headers,
          withCredentials: true,
          validateStatus: () => true,
        });

        const list = Array.isArray(resp.data)
          ? resp.data
          : Array.isArray(resp.data?.data)
            ? resp.data.data
            : [];

        if (resp.status >= 200 && resp.status < 300 && list.length > 0) {
          tahunAktif = yr;
          semesterAktif = sem;
          if (!userData.nomor && list[0]?.mahasiswa) {
            userData.nomor = list[0].mahasiswa;
          }
          foundPeriod = true;
          break;
        }
      } catch (_) {
        // Lanjut ke kombinasi tahun/semester berikutnya
      }
    }
    if (foundPeriod) break;
  }

  const stateObj = {
    config_aplikasi: {
      tahun_aktif: tahunAktif,
      semester_aktif: semesterAktif,
    },
    tahun_aktif: tahunAktif,
    semester_aktif: semesterAktif,
    user: userData,
  };

  const fileContent = `var a, b, c, d;\nmodule.exports = ${JSON.stringify(stateObj, null, 2)};\n`;
  WriteFile(Config.path.ETHOL_CONF_PATH(Config.ethol.email), fileContent);
  return stateObj;
};
