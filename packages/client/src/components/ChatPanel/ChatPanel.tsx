import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';

export function ChatPanel() {
  return (
    <div className="w-[420px] h-screen bg-garage-bg/95 backdrop-blur-xl border-l border-white/5 flex flex-col">
      {/* Header */}
      <div className="px-6 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <h2 className="text-white font-medium tracking-tight">Design Assistant</h2>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <MessageList />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-white/5">
        <ChatInput />
      </div>
    </div>
  );
}
