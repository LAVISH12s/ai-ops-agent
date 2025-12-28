import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import bodyParser from 'body-parser';
import cors from 'cors';
import { initDb } from './db';
import alertsRouter from './routes/alerts';
import incidentsRouter from './routes/incidents';
import actionsRouter from './routes/actions';
import { setupEventBus } from './services/eventBus';
import { setupWsHandlers } from './services/ws';

export async function startServer(port: number) {
  // await initDb(); // Commented out for demo without DB

  const app = express();
  app.use(cors());
  app.use(bodyParser.json({ limit: '1mb' }));

  app.use('/alerts', alertsRouter);
  app.use('/incidents', incidentsRouter);
  app.use('/actions', actionsRouter);

  // Datadog simulator endpoints
  import('./routes/datadog').then(mod => app.use('/sim/datadog', mod.default));

  // Auth
  import('./routes/auth').then(mod => app.use('/auth', mod.default));

  // Health
  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server });

  setupEventBus();
  setupWsHandlers(wss);
  import('./services/retryWorker').then(mod => mod.startRetryWorker());

  server.listen(port, () => {
    console.log(`Backend listening at http://0.0.0.0:${port}`);
  });
}
