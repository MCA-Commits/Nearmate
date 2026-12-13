import { useEffect, useRef } from 'react';
import { Check, CheckCheck, MessageCircle, Phone } from 'lucide-react';
import { buildTelLink, buildWhatsAppLink, formatTimeOnly } from '../utils/formatters.js';

function ChatWindow({
  booking,
  messages = [],
  currentUserId,
  typingUser = null,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, typingUser]);

  if (!booking) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-center text-sm text-text-secondary">
        Select a booking conversation to start messaging.
      </div>
    );
  }

  const isCustomer = booking.customerId === currentUserId;
  const counterpartName = isCustomer
    ? booking.providerName || 'Service Provider'
    : booking.customerName || 'Customer';
  const contactPhone = isCustomer ? booking.providerPhone : booking.customerPhone;
  const telHref = buildTelLink(contactPhone);
  const waHref = buildWhatsAppLink(
    isCustomer ? booking.providerWhatsapp || contactPhone : contactPhone,
    `Hi ${counterpartName}, regarding NearMate booking ${booking.bookingId}.`
  );

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-border bg-surface flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text-primary truncate">{counterpartName}</p>
          <p className="text-xs text-text-secondary truncate">
            {booking.bookingId} · {booking.serviceName} ({booking.status})
          </p>
        </div>

        <div className="flex items-center gap-2">
          {telHref && (
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-nm text-xs font-medium bg-background border border-border text-text-primary hover:bg-primary-light hover:text-primary no-underline nm-focus-ring"
            >
              <Phone className="w-3.5 h-3.5" />
              Call
            </a>
          )}
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-nm text-xs font-medium bg-success-light border border-success/20 text-success hover:bg-success hover:text-white no-underline nm-focus-ring"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-background">
        {messages.length === 0 ? (
          <div className="text-center py-10 text-sm text-text-secondary">
            No messages yet for {booking.bookingId}. Say hello below!
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === currentUserId;
            return (
              <div
                key={msg._id || `${msg.createdAt}-${msg.message}`}
                className={['flex', isMine ? 'justify-end' : 'justify-start'].join(' ')}
              >
                <div
                  className={[
                    'max-w-[80%] sm:max-w-[70%] rounded-nm-lg px-3.5 py-2.5 text-sm shadow-sm',
                    isMine
                      ? 'bg-primary text-white rounded-br-sm'
                      : 'bg-surface border border-border text-text-primary rounded-bl-sm',
                  ].join(' ')}
                >
                  {!isMine && (
                    <p className="text-[11px] font-semibold text-primary mb-0.5">
                      {msg.senderName}
                    </p>
                  )}
                  <p className="whitespace-pre-wrap break-words">{msg.message}</p>
                  <div
                    className={[
                      'mt-1 flex items-center justify-end gap-1 text-[10px]',
                      isMine ? 'text-white/80' : 'text-text-secondary',
                    ].join(' ')}
                  >
                    <span>{formatTimeOnly(msg.createdAt)}</span>
                    {isMine &&
                      (msg.readStatus ? (
                        <CheckCheck className="w-3.5 h-3.5" aria-label="Read" />
                      ) : (
                        <Check className="w-3.5 h-3.5" aria-label="Delivered" />
                      ))}
                  </div>
                </div>
              </div>
            );
          })
        )}

        {typingUser && (
          <div className="text-xs italic text-text-secondary">Typing...</div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

export default ChatWindow;
