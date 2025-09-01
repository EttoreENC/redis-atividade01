const express = require('express');
const bodyParser = require('body-parser');
const redis = require('redis');
const path = require('path');

const PORT = process.env.PORT || 3000;
const REDIS_HOST = process.env.REDIS_HOST || '127.0.0.1';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379', 10);

const app = express();
let cli = null;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/mensagem', async (req, res) => {
  const { apelido, mensagem } = req.body;
  try {
    await cli.xAdd('mensagens', '*', { apelido, mensagem });
    res.json({ status: 'Mensagem enviada!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao enviar mensagem.' });
  }
});

app.get('/mensagens', async (req, res) => {
  const lastId = req.query.lastId || '$';
  try {
    const data = await cli.xRead({ key: 'mensagens', id: lastId }, { BLOCK: 0 });
    if (!data) return res.json({ mensagens: [], lastId });
    const messages = data[0].messages.map(m => ({
      id: m.id,
      apelido: m.message.apelido,
      mensagem: m.message.mensagem
    }));
    const newLastId = messages[messages.length - 1].id;
    res.json({ mensagens: messages, lastId: newLastId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao ler mensagens.' });
  }
});

app.listen(PORT, async () => {
  cli = redis.createClient({ socket: { host: REDIS_HOST, port: REDIS_PORT } });
  cli.on('error', console.error);
  await cli.connect();
  console.log('Redis conectado?', cli.isOpen);
  console.log('PING:', await cli.ping());
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});