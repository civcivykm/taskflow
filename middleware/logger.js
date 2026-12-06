const fs = require('fs');
const path = require('path');

const LOG_KLASORU = path.join(__dirname, '..', 'logs');
const LOG_DOSYASI = path.join(LOG_KLASORU, 'requests.log');

if (!fs.existsSync(LOG_KLASORU)) {
  fs.mkdirSync(LOG_KLASORU);
}

function logger(req, res, next) {
  const baslangic = Date.now();

  res.on('finish', () => {
    const zaman = new Date().toISOString();
    const sure = Date.now() - baslangic;
    const satir = `[${zaman}] ${req.method} ${req.originalUrl} → ${res.statusCode} (${sure} ms)`;

    console.log(satir);
    fs.appendFile(LOG_DOSYASI, satir + '\n', (hata) => {
      if (hata) console.error('Log dosyasına yazılamadı:', hata.message);
    });
  });

  next();
}

module.exports = { logger };
