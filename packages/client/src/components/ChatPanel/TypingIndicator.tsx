export function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="bg-garage-border rounded-lg px-4 py-3">
        <div className="flex gap-1.5">
          <span
            className="w-2 h-2 bg-garage-muted rounded-full animate-bounce"
            style={{ animationDelay: '0ms', animationDuration: '600ms' }}
          />
          <span
            className="w-2 h-2 bg-garage-muted rounded-full animate-bounce"
            style={{ animationDelay: '150ms', animationDuration: '600ms' }}
          />
          <span
            className="w-2 h-2 bg-garage-muted rounded-full animate-bounce"
            style={{ animationDelay: '300ms', animationDuration: '600ms' }}
          />
        </div>
      </div>
    </div>
  );
}
