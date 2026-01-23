import { useEffect, useRef } from 'react';
import { useChatStore } from '../../stores/chatStore';
import { TypingIndicator } from './TypingIndicator';

export function MessageList() {
  const { messages, isLoading } = useChatStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="p-6 text-center">
        <div className="text-garage-text font-medium mb-2">Welcome to Xzibit</div>
        <p className="text-garage-muted text-sm leading-relaxed">
          Tell me how you want to customize your Porsche 911. Try something like:
        </p>
        <div className="mt-4 space-y-2">
          <div className="text-sm text-garage-muted italic">"Make it guards red"</div>
          <div className="text-sm text-garage-muted italic">"Give it a matte black finish"</div>
          <div className="text-sm text-garage-muted italic">"I want gold wheels"</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
              message.role === 'user'
                ? 'bg-blue-600 text-white rounded-br-md'
                : 'bg-garage-border text-garage-text rounded-bl-md'
            }`}
          >
            {message.content}
          </div>
        </div>
      ))}
      {isLoading && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  );
}
