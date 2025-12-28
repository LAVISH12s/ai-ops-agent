import { publishEvent } from './eventBus';

export function produce(topic: string, payload: any) {
  // simple shim for local development that publishes to event bus
  publishEvent(topic, payload);
}

export function consume(topic: string, handler: (payload: any)=>void) {
  // event bus offers onEvent, but to keep API stable, we wire a thin wrapper
  import('./eventBus').then(mod => mod.onEvent(topic, handler));
}

export default { produce, consume };
