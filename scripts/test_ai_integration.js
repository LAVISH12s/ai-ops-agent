const axios = require('axios');
const Ajv = require('ajv');
const incidentSchema = {
  type: 'object',
  properties: {
    root_cause: { type: 'string' },
    severity: { type: 'string', enum: ['info','warning','critical'] },
    confidence: { type: 'number', minimum: 0, maximum: 1 },
    suggested_actions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          type: { type: 'string', enum: ['scale','restart','rollback','other'] },
          description: { type: 'string' },
          params: { type: 'object' }
        },
        required: ['id','type','description','params']
      }
    }
  },
  required: ['root_cause','severity','confidence','suggested_actions'],
  additionalProperties: false
};

async function run() {
  const api = process.env.API_URL || 'http://localhost:4000';
  console.log('Triggering simulate alert...');
  await axios.post(api + '/alerts/simulate', {});
  await new Promise(r=>setTimeout(r, 2500));

  console.log('Fetching incidents...');
  const incs = (await axios.get(api + '/incidents')).data;
  if (!incs || incs.length === 0) { console.error('No incidents'); process.exit(1);} 

  const inc = incs[0];
  const ajv = new Ajv({ allErrors: true, strict: false });
  const validate = ajv.compile(incidentSchema);

  const valid = validate({ root_cause: inc.root_cause, severity: inc.severity, confidence: inc.confidence, suggested_actions: inc.suggestions });
  if (!valid) {
    console.error('Incident does not match schema', validate.errors);
    process.exit(1);
  }
  console.log('Incident matches schema');

  console.log('AI integration test passed');
}

run().catch(err=>{ console.error(err.response?.data || err.message); process.exit(1); });
