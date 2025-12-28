const axios = require('axios');

async function run() {
  const api = process.env.API_URL || 'http://localhost:4000';
  console.log('Sending simulate alert...');
  await axios.post(api + '/alerts/simulate', {});

  // wait a bit for processing
  await new Promise(r=>setTimeout(r,3000));

  console.log('Fetching incidents...');
  const incs = (await axios.get(api + '/incidents')).data;
  console.log('Incidents:', incs);

  if (incs.length === 0) {
    console.error('No incidents found');
    process.exit(1);
  }

  const inc = incs[0];
  if (!inc.suggestions || inc.suggestions.length === 0) {
    console.error('No suggestions, nothing to approve');
    process.exit(1);
  }

  console.log('Logging in as admin...');
  const login = await axios.post(api + '/auth/login', { username: process.env.ADMIN_USER || 'admin', password: process.env.ADMIN_PASS || 'password' });
  const token = login.data.token;

  const actionId = inc.suggestions[0].id;
  console.log('Approving action', actionId);
  const res = await axios.post(api + `/actions/${inc.id}/actions/${actionId}/approve`, {}, { headers: { Authorization: `Bearer ${token}` } });
  console.log('Action result:', res.data);
}

run().catch(err=>{ console.error(err.response?.data || err.message); process.exit(1); });
