interface Env {
  BLOC6_WORKER: {
    fetch(request: Request): Promise<Response>;
  };
}

interface EventContext {
  request: Request;
  env: Env;
}

export function onRequestGet(context: EventContext): Promise<Response> {
  return context.env.BLOC6_WORKER.fetch(context.request);
}
