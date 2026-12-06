const DURUMLAR = ['todo', 'in-progress', 'completed'];
const ONCELIKLER = ['low', 'medium', 'high'];

function gorevHatalariniBul(gorev) {
  const { title, description, status, priority, assignee } = gorev || {};
  const hatalar = [];

  if (!title || typeof title !== 'string' || title.trim().length < 3) {
    hatalar.push('title en az 3 karakter olmalı');
  }

  if (description !== undefined && (typeof description !== 'string' || description.length > 500)) {
    hatalar.push('description en fazla 500 karakterlik bir metin olmalı');
  }

  if (!ONCELIKLER.includes(priority)) {
    hatalar.push(`priority şunlardan biri olmalı: ${ONCELIKLER.join(', ')}`);
  }

  if (!assignee || typeof assignee !== 'string' || assignee.trim().length < 2) {
    hatalar.push('assignee en az 2 karakter olmalı');
  }

  if (!DURUMLAR.includes(status)) {
    hatalar.push(`status şunlardan biri olmalı: ${DURUMLAR.join(', ')}`);
  }

  return hatalar;
}

function varsayilanlariEkle(govde) {
  return {
    description: '',
    status: 'todo',
    priority: 'medium',
    ...(govde || {}),
  };
}

function gorevDogrula(req, res, next) {
  const hatalar = gorevHatalariniBul(varsayilanlariEkle(req.body));

  if (hatalar.length > 0) {
    return res.status(400).json({ basarili: false, hatalar });
  }

  next();
}

module.exports = { gorevDogrula, gorevHatalariniBul, varsayilanlariEkle, DURUMLAR, ONCELIKLER };
