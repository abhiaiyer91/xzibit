import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { useChatStore } from '../../stores/chatStore';
import { useChat } from '../../hooks/useChat';
import { TypingIndicator } from './TypingIndicator';

const SUGGESTIONS = [
  'Make it guards red with a matte finish',
  'Give me gold wheels',
  'I want Miami blue metallic',
];

export function MessageList() {
  const { messages, isLoading } = useChatStore();
  const { sendMessage } = useChat();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center px-8 text-center">
        <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
          <svg
            className="w-6 h-6 text-white/40"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </div>
        <p className="text-white/60 text-sm leading-relaxed mb-6">
          Describe how you want to customize your car
        </p>
        <div className="space-y-2 w-full max-w-[280px]">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => sendMessage(suggestion)}
              className="w-full text-left text-xs text-white/50 bg-white/5 rounded-lg px-3 py-2.5 hover:bg-white/10 hover:text-white/70 transition-all duration-200 cursor-pointer"
            >
              "{suggestion}"
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 space-y-6">
      {messages.map((message) => (
        <div key={message.id} className="group">
          {message.role === 'user' ? (
            <div className="flex justify-end">
              <div className="max-w-[85%] bg-white text-garage-bg text-sm rounded-2xl rounded-br-md px-4 py-2.5">
                {message.content}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-md bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span className="text-[11px] text-white/40 font-medium uppercase tracking-wider">Assistant</span>
              </div>
              <div className="prose prose-invert prose-sm max-w-none pl-7">
                <ReactMarkdown
                  components={{
                    p: ({ children }) => <p className="text-white/80 leading-relaxed mb-3 last:mb-0">{children}</p>,
                    strong: ({ children }) => <strong className="text-white font-semibold">{children}</strong>,
                    em: ({ children }) => <em className="text-white/70">{children}</em>,
                    pre: ({ children }) => {
                      // Hide empty pre blocks
                      if (!children) return null;
                      return (
                        <pre className="bg-white/5 rounded-lg p-3 overflow-x-auto mb-3">
                          {children}
                        </pre>
                      );
                    },
                    code: ({ children, className }) => {
                      // Check if it's a code block (has language class) or inline code
                      const isBlock = className?.startsWith('language-');
                      if (isBlock) {
                        return (
                          <code className="text-emerald-400 text-xs font-mono">
                            {children}
                          </code>
                        );
                      }
                      return (
                        <code className="text-emerald-400 bg-white/5 rounded px-1.5 py-0.5 text-xs font-mono">
                          {children}
                        </code>
                      );
                    },
                    ul: ({ children }) => <ul className="text-white/80 space-y-1 mb-3 list-disc list-inside">{children}</ul>,
                    ol: ({ children }) => <ol className="text-white/80 space-y-1 mb-3 list-decimal list-inside">{children}</ol>,
                    li: ({ children }) => <li className="text-white/80">{children}</li>,
                    h1: ({ children }) => <h1 className="text-white font-semibold text-lg mb-2">{children}</h1>,
                    h2: ({ children }) => <h2 className="text-white font-semibold text-base mb-2">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-white font-medium text-sm mb-2">{children}</h3>,
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      ))}
      {isLoading && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  );
}
