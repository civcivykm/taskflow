const express = require('express');
const { oku, guvenliYaz } = require('../utils/dosya');
const { gorevDogrula, gorevHatalariniBul, varsayilanlariEkle, ONCELIKLER } = require('../middleware/dogrula');

const router = express.Router();
const DOSYA = 'tasks.json';
const GUNCELLENEBILIR_ALANLAR = ['title', 'description', 'status', 'priority', 'assignee'];

function yeniIdBul(liste) {
  return liste.length > 0 ? Math.max(...liste.map((g) => g.id)) + 1 : 1;
}

function sayfala(liste, query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.max(1, parseInt(query.limit, 10) || 10);
  const total = liste.length;

  return {
    total,
    page,
    totalPages: Math.ceil(total / limit),
    data: liste.slice((page - 1) * limit, page * limit),
  };
}

function sirala(liste, sort) {
  const kopya = [...liste];

  if (sort === 'createdAt') {
    kopya.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }
  if (sort === '-createdAt') {
    kopya.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  if (sort === 'priority') {
    kopya.sort((a, b) => ONCELIKLER.indexOf(b.priority) - ONCELIKLER.indexOf(a.priority));
  }

  return kopya;
}

router.get('/', (req, res) => {
  let gorevler = oku(DOSYA);
  const { status, priority, assignee, sort } = req.query;

  if (status) {
    gorevler = gorevler.filter((g) => g.status === status);
  }
  if (priority) {
    gorevler = gorevler.filter((g) => g.priority === priority);
  }
  if (assignee) {
    gorevler = gorevler.filter((g) => g.assignee.toLowerCase() === assignee.toLowerCase());
  }

  res.json(sayfala(sirala(gorevler, sort), req.query));
});

router.get('/search', (req, res) => {
  const keyword = (req.query.keyword || '').trim().toLowerCase();

  if (!keyword) {
    return res.status(400).json({ hata: 'keyword parametresi zorunludur' });
  }

  const sonuclar = oku(DOSYA).filter(
    (g) => g.title.toLowerCase().includes(keyword) || (g.description || '').toLowerCase().includes(keyword)
  );

  res.json(sayfala(sonuclar, req.query));
});

router.get('/assignee/:name', (req, res) => {
  const isim = req.params.name.toLowerCase();
  const gorevler = oku(DOSYA).filter((g) => g.assignee.toLowerCase() === isim);

  res.json(sayfala(gorevler, req.query));
});

router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const gorev = oku(DOSYA).find((g) => g.id === id);

  if (!gorev) {
    return res.status(404).json({ hata: 'Görev bulunamadı' });
  }

  res.json(gorev);
});

router.post('/', gorevDogrula, (req, res) => {
  const gorevler = oku(DOSYA);
  const govde = varsayilanlariEkle(req.body);
  const simdi = new Date().toISOString();

  const yeniGorev = {
    id: yeniIdBul(gorevler),
    title: govde.title.trim(),
    description: govde.description,
    status: govde.status,
    priority: govde.priority,
    assignee: govde.assignee.trim().toLowerCase(),
    createdAt: simdi,
    updatedAt: simdi,
  };

  gorevler.push(yeniGorev);
  guvenliYaz(DOSYA, gorevler);

  res.status(201).json(yeniGorev);
});

router.put('/:id', gorevDogrula, (req, res) => {
  const gorevler = oku(DOSYA);
  const id = parseInt(req.params.id, 10);
  const index = gorevler.findIndex((g) => g.id === id);

  if (index === -1) {
    return res.status(404).json({ hata: 'Görev bulunamadı' });
  }

  const govde = varsayilanlariEkle(req.body);

  const guncelGorev = {
    id: id,
    title: govde.title.trim(),
    description: govde.description,
    status: govde.status,
    priority: govde.priority,
    assignee: govde.assignee.trim().toLowerCase(),
    createdAt: gorevler[index].createdAt,
    updatedAt: new Date().toISOString(),
  };

  gorevler[index] = guncelGorev;
  guvenliYaz(DOSYA, gorevler);

  res.json(guncelGorev);
});

router.patch('/:id', (req, res) => {
  const gorevler = oku(DOSYA);
  const id = parseInt(req.params.id, 10);
  const index = gorevler.findIndex((g) => g.id === id);

  if (index === -1) {
    return res.status(404).json({ hata: 'Görev bulunamadı' });
  }

  const degisiklikler = {};
  for (const alan of GUNCELLENEBILIR_ALANLAR) {
    if (req.body && req.body[alan] !== undefined) {
      degisiklikler[alan] = req.body[alan];
    }
  }

  const guncelGorev = {
    ...gorevler[index],
    ...degisiklikler,
    id: id,
    createdAt: gorevler[index].createdAt,
    updatedAt: new Date().toISOString(),
  };

  const hatalar = gorevHatalariniBul(guncelGorev);
  if (hatalar.length > 0) {
    return res.status(400).json({ basarili: false, hatalar });
  }

  guncelGorev.assignee = guncelGorev.assignee.trim().toLowerCase();
  gorevler[index] = guncelGorev;
  guvenliYaz(DOSYA, gorevler);

  res.json(guncelGorev);
});

router.delete('/:id', (req, res) => {
  const gorevler = oku(DOSYA);
  const id = parseInt(req.params.id, 10);
  const index = gorevler.findIndex((g) => g.id === id);

  if (index === -1) {
    return res.status(404).json({ hata: 'Görev bulunamadı' });
  }

  gorevler.splice(index, 1);
  guvenliYaz(DOSYA, gorevler);

  res.status(204).send();
});

module.exports = router;
