import React, { useState, useEffect, useRef } from 'react';

import { supabase } from '../lib/supabase';

import {
  ArrowLeft,
  Send,
  MessageCircle,
  Search,
  User,
  Clock,
  Check,
  CheckCheck,
  Plus,
  X
} from 'lucide-react';

export default function Messages({
  onClose,
  initialListing = null
}) {
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] =
    useState(null);

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  const messagesEndRef = useRef(null);

  useEffect(() => {
    initializeMessages();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  }, [messages]);

  async function initializeMessages() {
    try {
      const {
        data: { user: currentUser },
        error: authError
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!currentUser) {
        setError('Please sign in to use messages.');
        setLoading(false);
        return;
      }

      setUser(currentUser);

      await loadConversations(currentUser.id);

    } catch (error) {
      console.error('Messaging initialization error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadConversations(userId) {
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
      .order('updated_at', { ascending: false });

    if (error) throw error;

    const listingIds = [
      ...new Set(
        (data || [])
          .map(item => item.listing_id)
          .filter(Boolean)
      )
    ];

    let listingMap = {};

    if (listingIds.length > 0) {
      const { data: listings } = await supabase
        .from('listings')
        .select('id, title, image_url, price')
        .in('id', listingIds);

      (listings || []).forEach(item => {
        listingMap[item.id] = item;
      });
    }

    setConversations(
      (data || []).map(item => ({
        ...item,
        listing: listingMap[item.listing_id] || null
      }))
    );
  }  async function openOrCreateConversation(listing) {
    if (!user || !listing) return;

    if (listing.seller_id === user.id) {
      setError("You cannot start a conversation with yourself.");
      return;
    }

    try {
      setError('');

      const { data: existing, error: findError } =
        await supabase
          .from('conversations')
          .select('*')
          .eq('listing_id', listing.id)
          .eq('buyer_id', user.id)
          .maybeSingle();

      if (findError) throw findError;

      let conversation = existing;

      if (!conversation) {
        const { data, error } = await supabase
          .from('conversations')
          .insert({
            listing_id: listing.id,
            buyer_id: user.id,
            seller_id: listing.seller_id
          })
          .select()
          .single();

        if (error) throw error;

        conversation = data;
      }

      setActiveConversation({
        ...conversation,
        listing
      });

      await loadMessages(conversation.id);

      await loadConversations(user.id);

    } catch (error) {
      console.error('Conversation error:', error);
      setError(error.message);
    }
  }

  async function loadMessages(conversationId) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      setMessages(data || []);

    } catch (error) {
      console.error('Messages loading error:', error);
      setError(error.message);
    }
  }

  useEffect(() => {
    if (!activeConversation) return;

    const conversationId = activeConversation.id;

    loadMessages(conversationId);

    const channel = supabase
      .channel(`messages-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        payload => {
          setMessages(previous => {
            const alreadyExists = previous.some(
              item => item.id === payload.new.id
            );

            if (alreadyExists) return previous;

            return [...previous, payload.new];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };

  }, [activeConversation?.id]);

  async function sendMessage(event) {
    event.preventDefault();

    const messageText = newMessage.trim();

    if (!messageText || !activeConversation || sending) {
      return;
    }

    try {
      setSending(true);
      setError('');

      const { error } = await supabase
        .from('messages')
        .insert({
          conversation_id: activeConversation.id,
          sender_id: user.id,
          body: messageText
        });

      if (error) throw error;

      setNewMessage('');

    } catch (error) {
      console.error('Message sending error:', error);
      setError(error.message);
    } finally {
      setSending(false);
    }
  }

  function formatMessageTime(date) {
    return new Date(date).toLocaleTimeString('en-NG', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function getOtherParticipant(conversation) {
    return conversation.buyer_id === user?.id
      ? 'Seller'
      : 'Buyer';
  }  useEffect(() => {
    if (user && initialListing) {
      openOrCreateConversation(initialListing);
    }
  }, [user, initialListing?.id]);

  const filteredConversations = conversations.filter(item =>
    (item.listing?.title || 'Conversation')
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="messages-page">

      <header className="messages-header">
        <button onClick={onClose} className="messages-back">
          <ArrowLeft size={20} />
          CampusPlug
        </button>

        <h2>
          <MessageCircle size={21} />
          Messages
        </h2>
      </header>

      {error && (
        <div className="messages-error">
          {error}
          <button onClick={() => setError('')}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="messages-layout">

        {/* CONVERSATION LIST */}

        <aside className="messages-sidebar">

          <div className="messages-sidebar-heading">
            <h3>Inbox</h3>
            <span>{conversations.length}</span>
          </div>

          <div className="messages-search">
            <Search size={17} />

            <input
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="conversation-list">

            {loading ? (
              <p className="messages-empty">
                Loading conversations...
              </p>
            ) : filteredConversations.length === 0 ? (
              <div className="messages-empty">
                <MessageCircle size={30} />
                <p>No conversations yet.</p>
                <small>
                  Contact a seller to start chatting.
                </small>
              </div>
            ) : (
              filteredConversations.map(item => (
                <button
                  key={item.id}
                  className={
                    activeConversation?.id === item.id
                      ? 'conversation-item active'
                      : 'conversation-item'
                  }
                  onClick={() => {
                    setActiveConversation(item);
                    setError('');
                  }}
                >
                  <div className="conversation-avatar">
                    <User size={21} />
                  </div>

                  <div className="conversation-info">
                    <strong>
                      {getOtherParticipant(item)}
                    </strong>

                    <span>
                      {item.listing?.title || 'Marketplace conversation'}
                    </span>

                    <small>
                      {new Date(item.updated_at).toLocaleDateString()}
                    </small>
                  </div>
                </button>
              ))
            )}

          </div>
        </aside>

        {/* CHAT WINDOW */}

        <section className="messages-chat">

          {activeConversation ? (
            <>
              <div className="chat-heading">

                <div className="conversation-avatar">
                  <User size={21} />
                </div>

                <div>
                  <h3>
                    {getOtherParticipant(activeConversation)}
                  </h3>

                  <span>
                    {activeConversation.listing?.title ||
                      'CampusPlug conversation'}
                  </span>
                </div>

                <button
                  className="chat-close"
                  onClick={() => {
                    setActiveConversation(null);
                    setMessages([]);
                  }}
                >
                  <X size={19} />
                </button>

              </div>

              {activeConversation.listing && (
                <div className="chat-product">

                  {activeConversation.listing.image_url && (
                    <img
                      src={activeConversation.listing.image_url}
                      alt={activeConversation.listing.title}
                    />
                  )}

                  <div>
                    <strong>
                      {activeConversation.listing.title}
                    </strong>

                    <span>
                      ₦{Number(
                        activeConversation.listing.price || 0
                      ).toLocaleString('en-NG')}
                    </span>
                  </div>

                </div>
              )}

              <div className="chat-messages">

                {messages.length === 0 ? (
                  <div className="messages-empty">
                    <MessageCircle size={30} />
                    <p>Start the conversation.</p>
                    <small>
                      Send a message to begin.
                    </small>
                  </div>
                ) : (
                  messages.map(message => {
                    const mine =
                      message.sender_id === user?.id;

                    return (
                      <div
                        key={message.id}
                        className={
                          mine
                            ? 'chat-message mine'
                            : 'chat-message theirs'
                        }
                      >
                        <div className="chat-bubble">
                          <p>{message.body}</p>

                          <small>
                            <Clock size={11} />
                            {formatMessageTime(message.created_at)}
                          </small>
                        </div>
                      </div>
                    );
                  })
                )}

                <div ref={messagesEndRef} />

              </div>

              <form
                className="chat-input-area"
                onSubmit={sendMessage}
              >
                <input
                  type="text"
                  placeholder="Write a message..."
                  value={newMessage}
                  maxLength={3000}
                  onChange={e => setNewMessage(e.target.value)}
                />

                <button
                  type="submit"
                  disabled={!newMessage.trim() || sending}
                >
                  <Send size={19} />
                </button>
              </form>
            </>
          ) : (
            <div className="chat-placeholder">
              <MessageCircle size={55} />

              <h2>Your conversations</h2>

              <p>
                Select a conversation to start chatting
                with a buyer or seller.
              </p>
            </div>
          )}

        </section>

      </div>

    </div>
  );
}