type Handler = (payload: any) => void;

const BACKEND_WS = import.meta.env.VITE_BACKEND_URL || 'ws://localhost:4000';

class WsClient {
  ws: WebSocket | null = null;
  handlers: Record<string, Handler[]> = {};

  connect() {
    if (this.ws) return;
    const url = BACKEND_WS.replace(/^http/, 'ws');
    this.ws = new WebSocket(url);
    this.ws.onopen = () => console.log('WS connected');
    this.ws.onmessage = (ev) => {
      try {
        const d = JSON.parse(ev.data);
        const list = this.handlers[d.type] || [];
        list.forEach(h => h(d.payload));
      } catch (e) {
        console.warn('ws parse error', e);
      }
    };
    this.ws.onclose = () => { console.log('WS closed'); this.ws = null; setTimeout(()=>this.connect(), 2000); };
  }

  on(type: string, handler: Handler) {
    this.handlers[type] = this.handlers[type] || [];
    this.handlers[type].push(handler);
  }
}

export const wsClient = new WsClient();
