import React from 'react';
import { render, screen } from '@testing-library/react';
import IncidentDetails from '../components/IncidentDetails';

// This test renders the component with a mocked fetch
beforeAll(()=>{
  global.fetch = (global as any).fetch || jest.fn(() => Promise.resolve({ json: () => Promise.resolve({}) }));
});

test('renders details basic structure', async ()=>{
  render(<IncidentDetails id={'dummy'} onClose={()=>{}} /> as any);
  expect(await screen.findByText(/AI Explanation|No found/i)).toBeTruthy();
});
