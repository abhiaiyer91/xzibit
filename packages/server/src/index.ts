import 'dotenv/config';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serve } from '@hono/node-server';
import health from './routes/health';
import chat from './routes/chat';
import generate from './routes/generate';

const app = new Hono();

app.use('/*', cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));

app.route('/health', health);
app.route('/api/chat', chat);
app.route('/api/generate', generate);

app.get('/', (c) => {
  return c.json({ message: 'Xzibit API' });
});

const port = 3001;
console.log(`Server running on http://localhost:${port}`);

serve({
  fetch: app.fetch,
  port,
});

export default app;
