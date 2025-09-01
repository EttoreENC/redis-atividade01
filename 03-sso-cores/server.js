const express = require('express');
const bodyParser = require('body-parser');
const redis = require('redis');
const path = require('path');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');

const PORT = process.env.PORT || 3000;
const REDIS_HOST = process.env.REDIS_HOST || '127.0.0.1';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379', 10);
const JWT_SECRET = process.env.JWT_SECRET || 'minhachavesecreta';

const app = express();
let cli = null;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

function mapCorTexto(c) { return (c || '').toLowerCase() === 'preto' ? 'black' : 'white'; }
function mapCorFundo(c) {
  const x = (c || '').toLowerCase();
  if (x === 'amarelo') return 'yellow';
  if (x === 'verde') return 'green';
  return 'blue';
}

app.get('/', async (req, res) => {
  try {
    const tokenCookie = req.cookies.tokencookie;
    if (tokenCookie) {
      const data = await cli.hGetAll(tokenCookie);
      if (data && Object.keys(data).length) {
        return res.render('principal', {
          corfrente: data.corFrente || 'white',
          corfundo: data.corFundo || 'blue'
        });
      }
    }
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
  } catch (e) {
    console.error(e);
    res.status(500).send('Erro');
  }
});

app.post('/login', async (req, res) => {
  try {
    const username = req.body.username;
    const senha = req.body.password;
    const corFrente = mapCorTexto(req.body.corfrente);
    const corFundo = mapCorFundo(req.body.corfundo);

    if (username === 'teste' && senha === 'teste') {
      const token = jwt.sign({ username }, JWT_SECRET);
      await cli.hSet(token, { corFrente, corFundo });
      res.cookie('tokencookie', token, { httpOnly: true });
      return res.render('principal', { corfrente: corFrente, corfundo: corFundo });
    }
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
  } catch (e) {
    console.error(e);
    res.status(500).send('Erro no login');
  }
});

app.get('/remove', (req, res) => {
  res.clearCookie('tokencookie');
  res.status(200).send('Cookie removido');
});

app.listen(PORT, async () => {
  cli = redis.createClient({ socket: { host: REDIS_HOST, port: REDIS_PORT } });
  cli.on('error', console.error);
  await cli.connect();
  console.log('Redis conectado?', cli.isOpen);
  console.log('PING:', await cli.ping());
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});