const express = require('express');
const path = require('path');
const redis = require('redis');

const PORT = process.env.PORT || 3000;
const REDIS_HOST = process.env.REDIS_HOST || '127.0.0.1';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379', 10);

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

let cli = null;

app.get('/registrar/cor=:cor', async (req, res) => {
  try {
    const cor = req.params.cor;
    const total = await cli.zIncrBy('votacao', 1, cor);
    console.log(`[VOTO] cor=${cor} total=${total}`);
    res.send(`OK - ${cor} -> ${total}`);
  } catch (e) {
    console.error(e);
    res.status(500).send('Erro ao registrar voto');
  }
});

// Endpoint opcional para placar
app.get('/placar', async (req, res) => {
  try {
    const data = await cli.zRangeWithScores('votacao', 0, -1);
    res.json(data);
  } catch (e) {
    console.error(e);
    res.status(500).send('Erro ao obter placar');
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