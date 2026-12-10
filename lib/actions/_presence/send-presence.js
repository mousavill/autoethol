const WriteLog = require("../../../helpers/write-log");
const SendTele = require("../../../helpers/send-wa");
const Config = require("../../../config");
const { ErrorHelper } = require("../../../helpers");

module.exports = async (ClientRequest, presensi, matkul, conf, headers) => {
  const jenisSchema = presensi?.jenisSchema ?? presensi?.jenis_schema ?? null;
  const mahasiswaNomor =
    conf?.user?.nomor || matkul?.mahasiswa || "5226600093";

  const data = {
    jenis_schema: jenisSchema,
    key: presensi?.key ?? null,
    kuliah: matkul?.nomor ?? null,
    kuliah_asal: matkul?.kuliah_asal ?? null,
    mahasiswa: mahasiswaNomor,
  };

  console.log("[SEND_PRESENCE] URL:", Config.url.URL_PRESENSI);
  console.log("[SEND_PRESENCE] Header keys:", Object.keys(headers || {}));
  console.log("[SEND_PRESENCE] Payload terkirim:", JSON.stringify(data, null, 2));
  console.log(
    "[SEND_PRESENCE] Sumber presensi:",
    JSON.stringify({
      open: presensi?.open,
      key: presensi?.key,
      jenisSchema: presensi?.jenisSchema,
      jenis_schema: presensi?.jenis_schema,
      tanggal_format: presensi?.tanggal_format,
      keys: Object.keys(presensi || {}),
    }),
  );
  console.log(
    "[SEND_PRESENCE] Sumber matkul:",
    JSON.stringify({
      nomor: matkul?.nomor,
      kuliah_asal: matkul?.kuliah_asal,
      mahasiswa: matkul?.mahasiswa,
      nama: matkul?.matakuliah?.nama || matkul?.nama,
    }),
  );

  const options = {
    url: Config.url.URL_PRESENSI,
    method: "POST",
    headers,
    data,
  };

  try {
    const response = await ClientRequest(options);
    console.log(
      "[SEND_PRESENCE] Response server:",
      JSON.stringify(response?.data),
    );

    const pesan = response?.data?.pesan || JSON.stringify(response?.data);
    const namaMatkul = matkul?.matakuliah?.nama || matkul?.nama || matkul?.nomor;
    const text = `Presensi ${namaMatkul} pada ${presensi?.tanggal_format || "-"} : ${pesan}`;

    WriteLog(text);

    const sudahAbsen =
      typeof pesan === "string" &&
      pesan.toLowerCase().includes("sudah melakukan");

    if (sudahAbsen) {
      console.log("[SEND_PRESENCE] Lewati Telegram: sudah absen di sesi ini.");
    } else {
      await SendTele(text);
    }

    return response.data;
  } catch (error) {
    console.error(
      "[SEND_PRESENCE] Error request:",
      error?.response?.data || error.message || String(error),
    );
    ErrorHelper(error);
    return;
  }
};
