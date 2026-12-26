# Panduan pasang dashboard waddeyGoldey

Nama menu Firebase atau GitHub mungkin berbeza sikit. Buat ikut turutan.

## A. Firebase (project BARU, dua project lama jangan disentuh)

1. Buka https://console.firebase.google.com dan tekan **Create a project**. Namakan contohnya `waddeygoldey`. Google Analytics tak perlu. Kekal pada pelan percuma **Spark**.
2. Buka **Authentication**, tekan **Get started**, pilih **Email/Password** dan hidupkan.
3. Di tab **Users**, tekan **Add user**. Isi email dan kata laluan BARU khas untuk dashboard. Jangan guna kata laluan Gmail atau broker.
4. Salin **User UID** pengguna tadi.
5. Buka **Realtime Database**, tekan **Create Database**, pilih **Singapore**, dan mula dalam **locked mode**.
6. Buka tab **Rules**, padam isi lama, tampal ini, ganti `UID_DEMO` dengan UID dari langkah 4 dan `KUNCI_EA` dengan nilai `InpFbCode` dalam EA, kemudian **Publish**:

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "waddey": {
      ".read": "auth != null && auth.uid === 'UID_DEMO'",
      ".write": "auth != null && auth.uid === 'UID_DEMO'",
      "KUNCI_EA": { ".read": true, ".write": true }
    }
  }
}
```

7. Di tab **Data**, salin alamat database, contohnya `https://waddeygoldey-default-rtdb.asia-southeast1.firebasedatabase.app`.
8. Buka **Project settings** (ikon gear) dan salin **Web API Key**. Kalau tiada, tekan ikon `</>` untuk tambah Web app, kemudian ambil nilai `apiKey`.

## B. Halaman dashboard (GitHub Pages)

1. Dalam repository dashboard, buka `config.js`, tekan ikon pensel, isi `url` (langkah A7) dan `key` (langkah A8), kemudian **Commit changes**.
2. Buka **Settings > Pages**, pilih **Deploy from a branch**, branch **main**, folder **/ (root)**, dan **Save**. Pada akaun GitHub percuma, repository mesti **Public**.
3. Tunggu sekejap. Alamatnya `https://NAMA-GITHUB.github.io/NAMA-REPOSITORY/`.
4. Buka di handphone, log masuk, kemudian guna **Add to Home Screen** supaya jadi macam app.

Selagi `config.js` kosong, halaman hanya menunjukkan data contoh. **Jangan** masukkan fail EA atau kata laluan ke dalam repository ini.

Web API Key memang boleh dilihat umum. Yang melindungi data ialah kata laluan dan Rules di langkah A6.

## C. MT5 di PC (akaun demo dahulu)

1. Buka `waddeyGoldeyM1.mq5` dalam MetaEditor dan tekan **F7**.
2. Dalam MT5: **Tools > Options > Expert Advisors**, tandakan **Allow WebRequest for listed URL**, dan tambah alamat database dari langkah A7.
3. Pasang EA pada chart XAUUSD M1. Dalam bahagian **DASHBOARD HANDPHONE**, tukar `InpDash` kepada true. `InpFbUrl` dan `InpFbCode` sudah diisi.
4. Tengok tab **Experts**. Kalau berjaya, keluar "Dashboard: bersambung, data sudah sampai ke Firebase".

`InpFbCode` ialah rahsia: sesiapa yang ada kunci itu boleh membaca data dan mengawal ON/OFF. Jangan kongsi fail EA atau gambar tetapannya, dan jangan masukkan kunci itu ke GitHub.

## Kalau tak jadi

| Mesej | Maksud |
|---|---|
| ralat 4014 | Alamat database belum dibenarkan (langkah C2) |
| HTTP 401 | Kunci dalam Rules tak sama dengan `InpFbCode` (langkah A6) |
| "Menunggu data pertama dari EA" | Dashboard betul, EA belum menghantar |
