export const incidentAnalysisSchema = {
  type: 'object',
  properties: {
    root_cause: { type: 'string' },
    severity: { type: 'string', enum: ['info', 'warning', 'critical'] },
    confidence: { type: 'number', minimum: 0, maximum: 1 },
    suggested_actions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          type: { type: 'string', enum: ['scale', 'restart', 'rollback', 'other'] },
          description: { type: 'string' },
          params: { type: 'object' }
        },
        required: ['id', 'type', 'description', 'params']
      }
    }
  },
  required: ['root_cause', 'severity', 'confidence', 'suggested_actions'],
  additionalProperties: false
};
