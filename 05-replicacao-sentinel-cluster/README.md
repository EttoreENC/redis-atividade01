# Replicação, Sentinel e Cluster — Anotações

## Replicação simples
- Inicie o **master**:
  ```sh
  redis-server --protected-mode no
  ```
- Inicie um **slave** apontando para o master:
  ```sh
  redis-server --protected-mode no --replicaof <IP_MASTER> 6379
  ```
- Valide via `INFO replication` e leitura da chave no slave.

## Sentinel
Arquivo `sentinel.conf` exemplo:
```
port 26379
sentinel monitor mymaster <IP_MASTER> 6379 1
sentinel down-after-milliseconds mymaster 5000
sentinel failover-timeout mymaster 5000
```
Suba o sentinel:
```sh
redis-sentinel sentinel.conf &
redis-cli -p 26379 info sentinel
redis-cli -p 26379 sentinel get-master-addr-by-name mymaster
```

### Node.js consultando o Sentinel
Veja `discoverMaster.js` — ele obtém host/porta do master corrente e conecta para ler/gravar.

## Cluster (6 nós, 3 mestres e 3 réplicas)
Arquivo `redis.conf` (um por nó):
```
cluster-enabled yes
cluster-config-file nodes.conf
cluster-node-timeout 5000
appendonly yes
```
Crie o cluster:
```sh
redis-cli --cluster create 127.0.0.1:7000 127.0.0.1:7001 127.0.0.1:7002 127.0.0.1:7003 127.0.0.1:7004 127.0.0.1:7005 --cluster-replicas 1
```