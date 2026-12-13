import { useState } from 'react';
import { Send } from 'lucide-react';
import Button from '../../../components/common/Button.jsx';

function MessageInput({ onSend, onTyping, disabled = false }) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled || sending) return;

    setSending(true);
    try {
      await onSend(trimmed);
      setText('');
      if (onTyping) onTyping(false);
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-3 border-t border-border bg-surface flex items-center gap-2"
    >
      <input
        type="text"
        value={text}
        disabled={disabled}
        placeholder={disabled ? 'Provider not assigned yet...' : 'Type your message...'}
        onChange={(e) => {
          setText(e.target.value);
          if (onTyping) onTyping(Boolean(e.target.value.trim()));
        }}
        className="flex-1 h-10 px-3.5 rounded-nm bg-background border border-border text-sm text-text-primary placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:opacity-60"
      />
      <Button
        type="submit"
        variant="primary"
        size="md"
        disabled={disabled || !text.trim()}
        loading={sending}
        rightIcon={<Send className="w-4 h-4" />}
      >
        Send
      </Button>
    </form>
  );
}

export default MessageInput;
