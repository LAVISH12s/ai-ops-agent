import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const client = axios.create({ baseURL: API_URL });

export async function fetchIncidents() {
  const res = await client.get('/incidents');
  return res.data;
}

export async function fetchIncident(id: string) {
  const res = await client.get(`/incidents/${id}`);
  return res.data;
}

export async function simulateAlert() {
  const res = await client.post('/alerts/simulate', {});
  return res.data;
}

export async function login(username: string, password: string) {
  const res = await client.post('/auth/login', { username, password });
  return res.data;
}

export async function approveAction(incidentId: string, actionId: string, token?: string) {
  const headers: any = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await client.post(`/actions/${incidentId}/actions/${actionId}/approve`, {}, { headers });
  return res.data;
}

export async function getHealth() {
  const res = await client.get('/health');
  return res.data;
}

export default client;
