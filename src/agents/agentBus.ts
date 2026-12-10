import type { AgentEvent, AgentRole } from '../types/domain';

const MAX_AGENT_EVENTS = 250;

export type AgentEventListener = (events: readonly AgentEvent[]) => void;

export class AgentBus {
  private events: AgentEvent[] = [];
  private seq = 0;
  private listeners = new Set<AgentEventListener>();

  publish(params: {
    simMinute: number;
    agent: AgentRole;
    level: AgentEvent['level'];
    message: string;
    detail?: string;
  }): AgentEvent {
    this.seq += 1;
    const event: AgentEvent = {
      id: `EVT-${this.seq}`,
      simMinute: params.simMinute,
      agent: params.agent,
      level: params.level,
      message: params.message,
      detail: params.detail,
    };

    this.events.push(event);
    if (this.events.length > MAX_AGENT_EVENTS) {
      this.events = this.events.slice(this.events.length - MAX_AGENT_EVENTS);
    }
    for (const listener of this.listeners) {
      listener(this.events);
    }
    return event;
  }

  getEvents(): readonly AgentEvent[] {
    return this.events;
  }

  subscribe(listener: AgentEventListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  clear(): void {
    this.events = [];
    this.seq = 0;
  }
}
