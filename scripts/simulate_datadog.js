const axios = require('axios');

async function run() {
  const api = process.env.API_URL || 'http://localhost:4000';
  console.log('Posting sample log & metric to simulator');
  await axios.post(api + '/sim/datadog/log', { service: 'worker', level: 'error', msg: 'sim: connection refused' });
  await axios.post(api + '/sim/datadog/metric', { service: 'worker', name: 'cpu', value: 95 });
  console.log('Triggering simulated alert');
  await axios.post(api + '/sim/datadog/alert', { title: 'Sim High CPU', priority: 'high' });
  console.log('Done');
}

run().catch(err=>{ console.error(err.response?.data || err.message); process.exit(1); });