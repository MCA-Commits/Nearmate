import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import BookingShell from '../components/BookingShell.jsx';
import ChatWindow from '../components/ChatWindow.jsx';
import MessageInput from '../components/MessageInput.jsx';
import Card from '../../../components/common/Card.jsx';
import Loader from '../../../components/common/Loader.jsx';
import {
  getConversations,
  getMessagesByBooking,
  sendMessage,
} from '../services/messageService.js';
import { getActiveUser } from '../services/apiClient.js';
import { useBookingSocket } from '../hooks/useBookingSocket.js';

function Messages() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeUser = getActiveUser();
  const initialBookingId = searchParams.get('bookingId') || '';

  const [conversations, setConversations] = useState([]);
  const [selectedBookingId, setSelectedBookingId] = useState(initialBookingId);
  const [activeBooking, setActiveBooking] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const typingTimeoutRef = useRef(null);

  const loadConversations = useCallback(async () => {
    try {
      const list = await getConversations();
      setConversations(list || []);
      if (!selectedBookingId && list?.length > 0) {
        setSelectedBookingId(list[0].bookingId);
      }
    } finally {
      setLoadingList(false);
    }
  }, [selectedBookingId]);

  const loadThread = useCallback(async (bookingId) => {
    if (!bookingId) return;
    setLoadingThread(true);
    try {
      const data = await getMessagesByBooking(bookingId);
      setActiveBooking(data?.booking || null);
      setMessages(data?.messages || []);
    } finally {
      setLoadingThread(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (selectedBookingId) {
      loadThread(selectedBookingId);
    }
  }, [selectedBookingId, loadThread]);

  const socketRef = useBookingSocket({
    bookingId: selectedBookingId || null,
    onEvent: {
      'chat:message': (msg) => {
        if (msg.bookingId === selectedBookingId) {
          setMessages((prev) => {
            if (prev.some((m) => m._id === msg._id)) return prev;
            return [...prev, msg];
          });
        }
        loadConversations();
      },
      'chat:read': ({ messageId, bookingId }) => {
        if (bookingId === selectedBookingId) {
          setMessages((prev) =>
            prev.map((m) => (m._id === messageId ? { ...m, readStatus: true } : m))
          );
        }
      },
      'chat:typing': ({ bookingId, userId, isTyping }) => {
        if (bookingId === selectedBookingId && userId !== activeUser.id) {
          setTypingUser(isTyping ? userId : null);
          clearTimeout(typingTimeoutRef.current);
          if (isTyping) {
            typingTimeoutRef.current = setTimeout(() => setTypingUser(null), 2500);
          }
        }
      },
    },
  });

  const handleSelectConversation = (bookingId) => {
    setSelectedBookingId(bookingId);
    setSearchParams({ bookingId });
  };

  const handleSend = async (text) => {
    if (!selectedBookingId) return;
    const created = await sendMessage({ bookingId: selectedBookingId, message: text });
    setMessages((prev) => {
      if (prev.some((m) => m._id === created._id)) return prev;
      return [...prev, created];
    });
    loadConversations();
  };

  const handleTyping = (isTyping) => {
    if (socketRef.current && selectedBookingId) {
      socketRef.current.emit('chat:typing', { bookingId: selectedBookingId, isTyping });
    }
  };

  return (
    <BookingShell
      pageTitle="Messages"
      pageSubtitle="Real-time booking chat, direct calling, and WhatsApp communication."
    >
      <Card padding="none" className="overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 h-[70vh] min-h-[480px]">
          <aside className="border-b md:border-b-0 md:border-r border-border overflow-y-auto bg-surface">
            <div className="px-4 py-3 border-b border-border">
              <h2 className="text-sm font-semibold text-text-primary">Booking Conversations</h2>
            </div>

            {loadingList ? (
              <div className="p-6 flex justify-center">
                <Loader size="sm" />
              </div>
            ) : conversations.length === 0 ? (
              <p className="p-4 text-sm text-text-secondary">
                No active conversations yet. Conversations appear once a booking has an assigned provider.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {conversations.map((conv) => {
                  const active = conv.bookingId === selectedBookingId;
                  return (
                    <li key={conv.bookingId}>
                      <button
                        type="button"
                        onClick={() => handleSelectConversation(conv.bookingId)}
                        className={[
                          'w-full text-left px-4 py-3 transition-colors nm-focus-ring',
                          active ? 'bg-primary-light' : 'hover:bg-background',
                        ].join(' ')}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-text-primary truncate">
                            {conv.counterpartName}
                          </span>
                          {conv.unreadCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary text-white">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-medium text-primary mt-0.5">
                          {conv.bookingId} · {conv.serviceName}
                        </p>
                        {conv.lastMessage && (
                          <p className="text-xs text-text-secondary truncate mt-1">
                            {conv.lastMessage}
                          </p>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>

          <section className="md:col-span-2 flex flex-col min-h-0 bg-background">
            {loadingThread ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader size="md" showLabel label="Loading conversation..." />
              </div>
            ) : (
              <>
                <ChatWindow
                  booking={activeBooking}
                  messages={messages}
                  currentUserId={activeUser.id}
                  typingUser={typingUser}
                />
                <MessageInput
                  onSend={handleSend}
                  onTyping={handleTyping}
                  disabled={!activeBooking?.providerId}
                />
              </>
            )}
          </section>
        </div>
      </Card>
    </BookingShell>
  );
}

export default Messages;
