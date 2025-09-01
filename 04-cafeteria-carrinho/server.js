const express = require('express');
const redis = require('redis');
const path = require('path');

const PORT = process.env.PORT || 3000;
const REDIS_HOST = process.env.REDIS_HOST || '127.0.0.1';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379', 10);

const app = express();
let cli = null;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/pedido', async (req, res) => {
  try {
    const itens = Array.isArray(req.body.itens) ? req.body.itens : [];
    const total = itens.reduce((acc, it) => acc + (Number(it.preco) * Number(it.quantidade)), 0);
    const order = {
      ip: (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').toString(),
      itens: JSON.stringify(itens),
      total: total.toFixed(2),
      ts: Date.now().toString()
    };
    await cli.xAdd('pedidos', '*', order);
    res.json({ status: `Pedido recebido. Total: R$ ${order.total}` });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Erro ao registrar pedido' });
  }
});

// opcional: listar últimos 20 pedidos
app.get('/pedidos', async (req, res) => {
  try {
    const rows = await cli.sendCommand(['XREVRANGE', 'pedidos', '+', '-', 'COUNT', '20']);
    res.json(rows || []);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Erro ao listar pedidos' });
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