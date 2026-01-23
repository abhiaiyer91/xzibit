import { Hono } from 'hono';
import type { HealthCheckResponse } from '@xzibit/shared';

const health = new Hono();

health.get('/', (c) => {
  const response: HealthCheckResponse = {
    status: 'ok',
    timestamp: Date.now(),
  };
  return c.json(response);
});

export default health;
