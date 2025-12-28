import React from 'react';
import { render, screen } from '@testing-library/react';
import IncidentCard from '../components/IncidentCard';

test('renders incident card with correct fields', ()=>{
  const inc = { id: '1', root_cause: 'Test cause', severity: 'critical', confidence: 0.9, created_at: new Date().toISOString() };
  render(<IncidentCard incident={inc} onSelect={()=>{}} />);
  expect(screen.getByText('Test cause')).toBeInTheDocument();
  expect(screen.getByText(/Severity:/)).toBeInTheDocument();
});
