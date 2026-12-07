const express = require('express');
const cors = require('cors');
const { initDb } = require('./db');

for (const key of ['DATABASE_URL', 'JWT_SECRET']) {
  if (!process.env[key]) {
    console.error(`Variável de ambiente ${key} não definida.`);
    process.exit(1);
  }
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '8mb' }));

app.get('/health', (req, res) => res.json({ ok: true }));
app.use('/auth', require('./routes/auth'));
app.use('/plants', require('./routes/plants'));
app.use('/forum', require('./routes/forum'));

app.use((req, res) => res.status(404).json({ error: 'Rota não encontrada.' }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Erro interno do servidor.' });
});

const port = process.env.PORT || 3000;

initDb()
  .then(() => app.listen(port, () => console.log(`API rodando na porta ${port}`)))
  .catch((err) => {
    console.error('Falha ao iniciar o banco de dados:', err);
    process.exit(1);
  });
