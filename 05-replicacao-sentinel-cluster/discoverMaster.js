const { createClient } = require('redis');

async function descobrirMaster() {
  const sentinelClient = createClient({ url: 'redis://127.0.0.1:26379' });
  await sentinelClient.connect();

  const masterInfo = await sentinelClient.sendCommand(['SENTINEL', 'get-master-addr-by-name', 'mymaster']);
  const [masterIP, masterPort] = masterInfo;
  console.log('Master atual:', masterIP, masterPort);

  const masterClient = createClient({ socket: { host: masterIP, port: parseInt(masterPort, 10) } });
  await masterClient.connect();

  await masterClient.set('msg', 'Teste');
  const valor = await masterClient.get('msg');
  console.log('Valor via master:', valor);

  await masterClient.quit();
  await sentinelClient.quit();
}

descobrirMaster().catch(console.error);