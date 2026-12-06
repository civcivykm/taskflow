const express = require('express');
const { oku } = require('../utils/dosya');
const { DURUMLAR, ONCELIKLER } = require('../middleware/dogrula');

const router = express.Router();

function say(liste, alan, degerler) {
  const sonuc = {};
  for (const deger of degerler) {
    sonuc[deger] = liste.filter((g) => g[alan] === deger).length;
  }
  return sonuc;
}

router.get('/completed', (req, res) => {
  const gorevler = oku('tasks.json').filter((g) => g.status === 'completed');
  res.json({ count: gorevler.length, tasks: gorevler });
});

router.get('/pending', (req, res) => {
  const gorevler = oku('tasks.json').filter((g) => g.status !== 'completed');
  res.json({ count: gorevler.length, tasks: gorevler });
});

router.get('/summary', (req, res) => {
  const gorevler = oku('tasks.json');
  const tamamlanan = gorevler.filter((g) => g.status === 'completed').length;

  const kisiBasina = {};
  for (const gorev of gorevler) {
    kisiBasina[gorev.assignee] = (kisiBasina[gorev.assignee] || 0) + 1;
  }

  res.json({
    totalTasks: gorevler.length,
    completionRate: gorevler.length > 0 ? Math.round((tamamlanan / gorevler.length) * 100) : 0,
    byStatus: say(gorevler, 'status', DURUMLAR),
    byPriority: say(gorevler, 'priority', ONCELIKLER),
    byAssignee: kisiBasina,
  });
});

module.exports = router;
