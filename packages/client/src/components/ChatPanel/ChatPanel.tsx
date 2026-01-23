import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import { useMobileUIStore } from '../../hooks/useMobileUI';

export function ChatPanel() {
  const { isChatOpen, closeChat } = useMobileUIStore();

  return (
    <>
      {/* Mobile backdrop */}
      {isChatOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 sm:hidden" onClick={closeChat} />
      )}

      {/* Chat panel - responsive */}
      <div
        className={`
        fixed sm:relative
        inset-y-0 right-0
        w-full sm:w-[320px] lg:w-[420px]
        max-w-[420px]
        h-screen
        bg-garage-bg/95 backdrop-blur-xl
        border-l border-white/5
        flex flex-col
        z-50
        transform transition-transform duration-300 ease-in-out
        ${isChatOpen ? 'translate-x-0' : 'translate-x-full'}
        sm:translate-x-0 sm:transform-none
      `}
      >
        {/* Mobile close button */}
        <button
          onClick={closeChat}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-white/60 hover:text-white sm:hidden z-10"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Header */}
        <div className="px-4 sm:px-6 py-5 border-b border-white/5">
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
    </>
  );
}
