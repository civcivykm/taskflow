const fs = require('fs');
const path = require('path');

const DATA_KLASORU = path.join(__dirname, '..', 'data');

function oku(dosyaAdi) {
  const yol = path.join(DATA_KLASORU, dosyaAdi);

  try {
    if (!fs.existsSync(yol)) {
      return [];
    }

    const metin = fs.readFileSync(yol, 'utf8');
    return JSON.parse(metin);
  } catch (hata) {
    console.error(`${dosyaAdi} okunamadı:`, hata.message);
    return [];
  }
}

function guvenliYaz(dosyaAdi, veri) {
  const yol = path.join(DATA_KLASORU, dosyaAdi);
  const geciciYol = yol + '.tmp';
  const yedekYol = yol + '.bak';

  try {
    const metin = JSON.stringify(veri, null, 2);

    if (fs.existsSync(yol)) {
      fs.copyFileSync(yol, yedekYol);
    }

    fs.writeFileSync(geciciYol, metin, 'utf8');
    fs.renameSync(geciciYol, yol);
    return true;
  } catch (hata) {
    console.error(`${dosyaAdi} yazılamadı:`, hata.message);
    return false;
  }
}

module.exports = { oku, guvenliYaz };
