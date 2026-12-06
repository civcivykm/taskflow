require('dotenv').config();
const express = require('express');
const { logger } = require('./middleware/logger');
const { bulunamadi, hataYakala } = require('./middleware/hataYakala');
const tasksRouter = require('./routes/tasks');
const reportsRouter = require('./routes/reports');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(logger);

app.get('/', (req, res) => {
  res.json({
    durum: 'Çalışıyor',
    proje: 'TaskFlow - Görev ve Proje Yönetim Sistemi API',
    endpointler: ['/tasks', '/reports/summary'],
  });
});

app.use('/tasks', tasksRouter);
app.use('/reports', reportsRouter);

app.use(bulunamadi);
app.use(hataYakala);

app.listen(PORT, () => {
  console.log(`TaskFlow API http://localhost:${PORT} adresinde çalışıyor`);
});
