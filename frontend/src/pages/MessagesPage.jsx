import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { messageService } from '../services/messageService';
import { userService } from '../services/userService';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

export const MessagesPage = () => {
  const [searchParams] = useSearchParams();
  const directTargetUserId = searchParams.get('userId');
  const { currentUser } = useAuth();
  const { showToast } = useNotification();
  const messagesEndRef = useRef(null);

  const [conversations, setConversations] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  // Load conversations
  useEffect(() => {
    const loadConversations = async () => {
      setLoading(true);
      try {
        const convList = await messageService.getConversations();
        setConversations(convList);

        if (directTargetUserId) {
          const target = await userService.getUserProfile(directTargetUserId);
          setActiveUser(target);
        } else if (convList.length > 0) {
          setActiveUser(convList[0].other_user);
        }
      } catch (err) {
        console.error('Failed to load conversations:', err);
      } finally {
        setLoading(false);
      }
    };

    loadConversations();
  }, [directTargetUserId]);

  // Load messages when activeUser changes
  useEffect(() => {
    if (!activeUser) return;
    const loadMessages = async () => {
      try {
        const msgList = await messageService.getMessages(activeUser.id);
        setMessages(msgList);
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      } catch (err) {
        console.error('Failed to load messages:', err);
      }
    };

    loadMessages();
    const interval = setInterval(loadMessages, 8000);
    return () => clearInterval(interval);
  }, [activeUser]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeUser) return;

    const content = newMessage.trim();
    setNewMessage('');
    setSending(true);

    try {
      const sent = await messageService.sendMessage(activeUser.id, content);
      setMessages((prev) => [...prev, sent]);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);

      // Update conversations list last message
      setConversations((prev) => {
        const existing = prev.find((c) => c.other_user.id === activeUser.id);
        if (existing) {
          return prev.map((c) =>
            c.other_user.id === activeUser.id
              ? { ...c, last_message: content, last_message_at: new Date().toISOString() }
              : c
          );
        }
        return [
          {
            id: sent.conversation_id,
            other_user: activeUser,
            last_message: content,
            last_message_at: new Date().toISOString(),
            unread_count: 0,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ];
      });
    } catch (err) {
      showToast(err.message || 'Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl shadow-sm overflow-hidden h-[calc(100vh-7.5rem)] flex flex-col md:flex-row">
      
      {/* Left Panel: Conversation Threads matching Stitch design */}
      <div className={`w-full md:w-80 lg:w-96 border-r border-outline-variant/30 flex flex-col ${activeUser ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-outline-variant/20 flex items-center justify-between">
          <h2 className="font-headline-sm text-title-lg font-bold text-on-surface">Messages</h2>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary-fixed text-primary">
            {conversations.length} Active
          </span>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-outline-variant/10">
          {conversations.length > 0 ? (
            conversations.map((c) => {
              const isSelected = activeUser?.id === c.other_user.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setActiveUser(c.other_user)}
                  className={`w-full flex items-center gap-3.5 p-4 text-left transition-colors ${
                    isSelected ? 'bg-surface-container-low border-l-4 border-primary' : 'hover:bg-surface-container-low/50'
                  }`}
                >
                  <img
                    src={c.other_user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                    alt={c.other_user.display_name}
                    className="w-12 h-12 rounded-full object-cover border border-outline-variant/30 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <p className="text-body-md font-bold text-on-surface truncate">
                        {c.other_user.display_name}
                      </p>
                      <span className="text-[11px] text-outline shrink-0">
                        {formatDistanceToNow(new Date(c.last_message_at), { addSuffix: false })}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant line-clamp-1">
                      {c.last_message || 'Start chatting...'}
                    </p>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-8 text-center text-outline">
              <span className="material-symbols-outlined text-3xl mb-1">chat_bubble_outline</span>
              <p className="text-sm">No conversations yet.</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Panel: Active Chat Dialogue */}
      <div className={`flex-1 flex flex-col bg-surface-container-lowest ${!activeUser ? 'hidden md:flex' : 'flex'}`}>
        {activeUser ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-outline-variant/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveUser(null)}
                  className="md:hidden p-1 rounded-full hover:bg-surface-container-low"
                >
                  <span className="material-symbols-outlined">arrow_back</span>
                </button>
                <img
                  src={activeUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                  alt={activeUser.display_name}
                  className="w-10 h-10 rounded-full object-cover border border-outline-variant/30"
                />
                <div>
                  <h3 className="font-bold text-on-surface text-base">{activeUser.display_name}</h3>
                  <p className="text-xs text-outline">@{activeUser.username}</p>
                </div>
              </div>
            </div>

            {/* Chat Dialogue Stream */}
            <div className="flex-1 p-4 sm:p-6 overflow-y-auto custom-scrollbar space-y-4">
              {messages.map((m) => {
                const isMine = m.sender_id === currentUser?.id;
                return (
                  <div
                    key={m.id}
                    className={`flex items-end gap-2.5 ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isMine && (
                      <img
                        src={m.sender?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                        alt={m.sender?.display_name}
                        className="w-7 h-7 rounded-full object-cover border border-outline-variant/30 shrink-0 mb-1"
                      />
                    )}
                    <div
                      className={`max-w-md rounded-2xl px-4 py-2.5 text-body-md shadow-sm ${
                        isMine
                          ? 'bg-primary text-on-primary rounded-br-none'
                          : 'bg-surface-container-low text-on-surface rounded-bl-none'
                      }`}
                    >
                      <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>
                      <p className={`text-[10px] mt-1 text-right ${isMine ? 'text-on-primary/70' : 'text-outline'}`}>
                        {formatDistanceToNow(new Date(m.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input Box matching Stitch design */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-outline-variant/20 flex items-center gap-3">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder={`Message @${activeUser.username}...`}
                className="flex-1 bg-surface-container-low border border-outline-variant/40 rounded-full py-3 px-5 text-body-md text-on-surface placeholder:text-outline outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              />
              <button
                type="submit"
                disabled={sending || !newMessage.trim()}
                className="w-11 h-11 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container disabled:opacity-40 transition-all shrink-0 shadow-sm"
              >
                <span className="material-symbols-outlined text-xl">send</span>
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-outline">
            <span className="material-symbols-outlined text-5xl mb-2">forum</span>
            <h3 className="text-lg font-bold text-on-surface mb-1">Your Direct Messages</h3>
            <p className="text-sm max-w-xs">Select a conversation or start chatting with community members.</p>
          </div>
        )}
      </div>

    </div>
  );
};
