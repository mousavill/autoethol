const ValidateToken = require("../auth/validate-token");
const Config = require("../../config");
const GrabSemuaMataKuliah = require("./grab-semua-mata-kuliah");

const { SendPresence, CheckPresence, HistoryPresence } = require("./_presence");

function logStep(step, status, detail = "") {
  const waktu = new Date().toISOString();
  const info = detail ? ` | ${detail}` : "";
  console.log(`[${waktu}] [${step}] ${status}${info}`);
}

module.exports = async (ClientRequest) => {
  const akun = Config?.ethol?.email || "unknown";
  let token;

  // 1. Login / Validasi Token
  try {
    logStep("1_LOGIN", "MULAI", akun);
    token = await ValidateToken(ClientRequest);
    if (!token) {
      throw new Error("Token kosong / login tidak mengembalikan token");
    }
    logStep("1_LOGIN", "BERHASIL", akun);
  } catch (err) {
    logStep("1_LOGIN", "GAGAL", err.message || String(err));
    throw err;
  }

  let ethol_config;
  try {
    ethol_config = require(Config.path.ETHOL_CONF_PATH(Config.ethol.email));
  } catch (err) {
    logStep("CONFIG_ETHOL", "GAGAL", err.message || String(err));
    throw err;
  }

  const headers = { token };

  // 2. Cek Daftar Mata Kuliah / Absensi
  let list_matakuliah = [];
  try {
    logStep(
      "2_CEK_MATKUL",
      "MULAI",
      `tahun=${ethol_config?.config_aplikasi?.tahun_aktif}, semester=${ethol_config?.config_aplikasi?.semester_aktif}`,
    );
    list_matakuliah =
      (await GrabSemuaMataKuliah(ClientRequest, ethol_config, headers)) || [];
    logStep(
      "2_CEK_MATKUL",
      "BERHASIL",
      `${list_matakuliah.length} mata kuliah ditemukan`,
    );
  } catch (err) {
    logStep("2_CEK_MATKUL", "GAGAL", err.message || String(err));
    throw err;
  }

  let success_presence = [];
  let openCount = 0;

  // 3. Cek Absensi Terbuka & 4. Eksekusi Absen per Mata Kuliah
  for (let i = 0; i < list_matakuliah.length; i++) {
    const matkul = list_matakuliah[i];
    const namaMatkul =
      matkul?.matakuliah?.nama || matkul?.nama || `matkul-${matkul?.nomor || i}`;

    let presensi;
    try {
      presensi = await CheckPresence(ClientRequest, matkul, headers);
    } catch (err) {
      logStep("3_CEK_TERBUKA", "GAGAL", `${namaMatkul}: ${err.message || err}`);
      continue;
    }

    if (!presensi || !presensi.open) {
      logStep("3_CEK_TERBUKA", "TIDAK_ADA", namaMatkul);
      continue;
    }

    openCount++;
    logStep(
      "3_CEK_TERBUKA",
      "TERBUKA",
      `${namaMatkul} (key=${presensi.key || "-"})`,
    );

    try {
      const riwayat_presensi =
        (await HistoryPresence(ClientRequest, matkul, ethol_config, headers)) ||
        [];

      const sudahAbsen =
        riwayat_presensi.length > 0 && riwayat_presensi[0].key === presensi.key;

      if (sudahAbsen) {
        logStep(
          "4_EKSEKUSI_ABSEN",
          "SUDAH_ABSEN",
          `${namaMatkul} (key=${presensi.key})`,
        );
        continue;
      }

      logStep("4_EKSEKUSI_ABSEN", "MULAI", namaMatkul);
      const data = await SendPresence(
        ClientRequest,
        presensi,
        matkul,
        ethol_config,
        headers,
      );

      if (data) {
        success_presence.push(data);
        logStep(
          "4_EKSEKUSI_ABSEN",
          "BERHASIL",
          `${namaMatkul} -> ${data.pesan || "terkirim"}`,
        );
      } else {
        logStep("4_EKSEKUSI_ABSEN", "GAGAL", `${namaMatkul} (response kosong)`);
      }
    } catch (err) {
      logStep(
        "4_EKSEKUSI_ABSEN",
        "GAGAL",
        `${namaMatkul}: ${err.message || err}`,
      );
    }
  }

  logStep(
    "RINGKASAN",
    "SELESAI",
    `terbuka=${openCount}, sukses_absen_baru=${success_presence.length}`,
  );

  return success_presence;
};
