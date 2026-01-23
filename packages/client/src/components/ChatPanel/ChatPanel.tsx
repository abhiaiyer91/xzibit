import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';

export function ChatPanel() {
  return (
    <div className="w-96 h-screen bg-garage-surface border-l border-garage-border flex flex-col">
      {/* Header */}
      <div className="p-5 border-b border-garage-border">
        <h2 className="text-garage-text font-semibold text-lg">Design Assistant</h2>
        <p className="text-garage-muted text-sm mt-0.5">Customize your Porsche 911</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-garage-border scrollbar-track-transparent">
        <MessageList />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-garage-border">
        <ChatInput />
      </div>
    </div>
  );
}
