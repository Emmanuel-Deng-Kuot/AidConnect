type Handler = (payload?: any) => void;

class EventBus {
  private handlers: { [key: string]: Handler[] } = {};

  on(event: string, handler: Handler) {
    if (!this.handlers[event]) this.handlers[event] = [];
    this.handlers[event].push(handler);
    return () => this.off(event, handler);
  }

  off(event: string, handler: Handler) {
    if (!this.handlers[event]) return;
    this.handlers[event] = this.handlers[event].filter((h) => h !== handler);
  }

  emit(event: string, payload?: any) {
    (this.handlers[event] || []).slice().forEach((h) => h(payload));
  }
}

export const eventBus = new EventBus();

export default eventBus;
