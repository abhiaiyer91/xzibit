import { Hono } from 'hono';
import type { CarConfig } from '@xzibit/shared';
import { carDesignerAgent } from '../agents/carDesigner';

interface ChatRequestBody {
  message: string;
  currentConfig?: CarConfig;
}

interface ChatResponseBody {
  message: string;
  configChanges: Partial<CarConfig> | null;
}

const chat = new Hono();

chat.post('/', async (c) => {
  try {
    const body = await c.req.json<ChatRequestBody>();

    if (!body.message || typeof body.message !== 'string') {
      return c.json({ error: 'Message is required' }, 400);
    }

    console.log('[Chat] User message:', body.message);
    console.log('[Chat] Current config:', body.currentConfig);

    const result = await carDesignerAgent.chat(body.message, body.currentConfig);

    console.log('[Chat] Agent response:', result.message.slice(0, 100) + '...');
    console.log('[Chat] Config changes:', result.configChanges);

    const response: ChatResponseBody = {
      message: result.message,
      configChanges: result.configChanges,
    };

    return c.json(response);
  } catch (error) {
    console.error('Chat error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

export default chat;
