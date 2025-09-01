# Atividade 01 — Redis

## 🚀 Pré-requisitos
- Docker Desktop (Redis rodando em container)
- Node.js 18+
- VS Code (ou outro terminal)

Subir Redis localmente:
```powershell
docker run --name redis -d -p 6379:6379 redis
docker exec -it redis redis-cli ping   # deve responder PONG


📌 Parte 1 — Comandos básicos no Redis CLI

Testes que comprovam o funcionamento:

SET msg "alo"
GET msg

EXPIRE msg 5
TTL msg

RPUSH fila A B C
LRANGE fila 0 -1

ZADD votacao 0 verde 0 amarelo 0 vermelho
ZINCRBY votacao 1 verde
ZRANGE votacao 0 -1 WITHSCORES

📌 Parte 2 — Use Cases com Node.js
01 — Votação de cores (ZSET)
cd 01-votacao-cores
npm install
$env:REDIS_HOST="127.0.0.1"; $env:REDIS_PORT="6379"; npm start


Acesse: http://localhost:3000

Conferir no Redis:

docker exec -it redis redis-cli ZRANGE votacao 0 -1 WITHSCORES

02 — Mural de mensagens (Streams)
cd 02-mural-mensagens
npm install
$env:REDIS_HOST="127.0.0.1"; $env:REDIS_PORT="6379"; npm start


Enviar: http://localhost:3000

Ver: http://localhost:3000/mensagens.html

Conferir no Redis:

docker exec -it redis redis-cli XRANGE mensagens - +

03 — SSO (Hashes + JWT + Cookie)
cd 03-sso-cores
npm install
$env:REDIS_HOST="127.0.0.1"; $env:REDIS_PORT="6379"; npm start


Login: usuário teste, senha teste.
Escolher cores e entrar → abre a tela principal.
Conferir no Redis (use o token do cookie):

docker exec -it redis redis-cli HGETALL <TOKEN>

04 — Cafeteria (Streams)
cd 04-cafeteria-carrinho
npm install
$env:REDIS_HOST="127.0.0.1"; $env:REDIS_PORT="6379"; npm start


Acesse: http://localhost:3000

Conferir no Redis:

docker exec -it redis redis-cli XRANGE pedidos - +

📌 Parte 3 — Persistência (RDB e AOF)
RDB (snapshots)
docker exec -it redis redis-cli SET rdb_demo "teste-rdb"
docker stop redis
docker start redis
docker exec -it redis redis-cli GET rdb_demo   # valor persiste


Evidência: arquivo dump.rdb presente em /data.

AOF (Append Only File)

Rodar Redis com AOF habilitado:

docker rm -f redis
docker run --name redis -d -p 6379:6379 -v redisdata:/data redis `
  redis-server --appendonly yes --appendfsync everysec


Testar:

docker exec -it redis redis-cli SET aof_demo "sobrevive-ao-kill"
docker kill redis
docker start redis
docker exec -it redis redis-cli GET aof_demo   # valor persiste


Evidência: arquivo appendonly.aof em /data.

📌 Parte 4 — Replicação (Master → Slave)

Criar um slave conectado ao master:

docker run -d --name redis-slave --network redislab redis `
  redis-server --replicaof redis 6379


Validar:

docker exec -it redis redis-cli SET repl_demo "vai-pro-slave"
docker exec -it redis-slave redis-cli GET repl_demo   # deve retornar


Evidências:

INFO replication mostrando roles

GET repl_demo no slave