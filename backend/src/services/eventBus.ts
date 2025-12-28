import EventEmitter from 'events';
import { processAlert } from './incidentAnalyzer';

const bus = new EventEmitter();

export function setupEventBus() {
  // Subscribe to alerts and process
  bus.on('alert:received', async (payload) => {
    try {
      await processAlert(payload.alertId, payload.normalized);
    } catch (err) {
      console.error('Processing alert failed', err);
    }
  });
}

export function publishEvent(name: string, payload: any) {
  bus.emit(name, payload);
}

export function onEvent(name: string, handler: (...args: any[]) => void) {
  bus.on(name, handler);
}
