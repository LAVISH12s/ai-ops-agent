import { WebSocketServer } from 'ws';

let wss: WebSocketServer | null = null;

export function setupWsHandlers(server: WebSocketServer) {
  wss = server;

  server.on('connection', (ws) => {
    ws.send(JSON.stringify({ type: 'welcome', ts: Date.now() }));
  });
}

export function broadcast(type: string, payload: any) {
  if (!wss) return;
  const msg = JSON.stringify({ type, payload, ts: Date.now() });
  wss.clients.forEach((c) => {
    if (c.readyState === 1) c.send(msg);
  });
}
