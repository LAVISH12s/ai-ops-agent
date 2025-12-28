const axios = require('axios');

async function run() {
  const api = process.env.API_URL || 'http://localhost:4000';
  console.log('Triggering simulate alert...');
  const sim = await axios.post(api + '/alerts/simulate', {});
  console.log('Sim result', sim.data);

  await new Promise(r=>setTimeout(r,3000));

  const incs = (await axios.get(api + '/incidents')).data;
  if (incs.length === 0) { console.error('No incidents'); process.exit(1); }
  const inc = incs[0];
  console.log('Incident found', inc.id);

  const login = await axios.post(api + '/auth/login', { username: process.env.ADMIN_USER || 'admin', password: process.env.ADMIN_PASS || 'password' });
  const token = login.data.token;

  if (!inc.suggestions || inc.suggestions.length === 0) { console.error('No suggestions to approve'); process.exit(1); }

  const actionId = inc.suggestions[0].id;
  console.log('Approving action', actionId);
  const res = await axios.post(api + `/actions/${inc.id}/actions/${actionId}/approve`, {}, { headers: { Authorization: `Bearer ${token}` } });
  console.log('Approve result:', res.data);

  // fetch audit log
  const logs = (await axios.get(api + `/incidents/${inc.id}/actions`)).data;
  console.log('Audit logs:', logs);
}

run().catch(err=>{ console.error(err.response?.data || err.message); process.exit(1); });