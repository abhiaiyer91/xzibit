import { useCallback, useState } from 'react';
import { useChatStore } from '../stores/chatStore';
import { useCarConfigStore } from '../stores/carConfigStore';
import type { CarConfig } from '@xzibit/shared';

interface GenerateModelRequest {
  prompt: string;
  suggestedName: string;
}

interface ChatApiResponse {
  message: string;
  configChanges: Partial<CarConfig> | null;
  generateModel: GenerateModelRequest | null;
  error?: string;
}

export function useChat() {
  const { addUserMessage, addAssistantMessage, setLoading, isLoading } = useChatStore();
  const { config, setConfig } = useCarConfigStore();
  const [pendingGeneration, setPendingGeneration] = useState<GenerateModelRequest | null>(null);

  const sendMessage = useCallback(
    async (message: string) => {
      const trimmed = message.trim();
      if (!trimmed || isLoading) return;

      addUserMessage(trimmed);
      setLoading(true);

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            currentConfig: config,
          }),
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const data: ChatApiResponse = await response.json();

        if (data.error) {
          throw new Error(data.error);
        }

        addAssistantMessage(data.message);

        if (data.configChanges) {
          setConfig(data.configChanges);
        }

        if (data.generateModel) {
          setPendingGeneration(data.generateModel);
        }
      } catch (error) {
        console.error('Chat error:', error);
        addAssistantMessage(
          "I'm having trouble connecting right now. Please check that the server is running and try again."
        );
      } finally {
        setLoading(false);
      }
    },
    [config, isLoading, addUserMessage, addAssistantMessage, setLoading, setConfig]
  );

  const clearPendingGeneration = useCallback(() => {
    setPendingGeneration(null);
  }, []);

  return {
    sendMessage,
    isLoading,
    pendingGeneration,
    clearPendingGeneration,
  };
}
