function bulunamadi(req, res) {
  res.status(404).json({ hata: `Böyle bir adres yok: ${req.method} ${req.originalUrl}` });
}

function hataYakala(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ hata: 'Gönderilen JSON geçersiz' });
  }

  console.error('Beklenmeyen hata:', err.message);
  res.status(500).json({ hata: 'Sunucuda beklenmeyen bir hata oluştu' });
}

module.exports = { bulunamadi, hataYakala };
