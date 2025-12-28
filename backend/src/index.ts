import dotenv from 'dotenv';
dotenv.config();
import { startServer } from './server';

const port = process.env.PORT ? parseInt(process.env.PORT) : 4000;

startServer(port).catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
