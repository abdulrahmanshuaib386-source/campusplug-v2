import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { Bell, X, CheckCheck } from 'lucide-react';

function Notifications({ user }) {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const unreadCount = notifications.filter(
    notification => !notification.is_read
  ).length;

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!user?.id) return;

    setLoading(true);

    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Notification error:', error.message);
    } else {
      setNotifications(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (!user?.id) {
      setNotifications([]);
      return;
    }

    fetchNotifications();

    // Listen for new notifications
    const channel = supabase
      .channel(`notifications-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        payload => {
          setNotifications(previous => [
            payload.new,
            ...previous
          ]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  // Mark one notification as read
  const markAsRead = async (id) => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      alert('Could not update notification.');
      return;
    }

    setNotifications(previous =>
      previous.map(notification =>
        notification.id === id
          ? { ...notification, is_read: true }
          : notification
      )
    );
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false);

    if (error) {
      alert('Could not update notifications.');
      return;
    }

    setNotifications(previous =>
      previous.map(notification => ({
        ...notification,
        is_read: true
      }))
    );
  };

  if (!user) return null;

  return (
    <div className="notification-wrapper">

      <button
        className="notification-bell"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) fetchNotifications();
        }}
        aria-label="Notifications"
      >
        <Bell size={21} />

        {unreadCount > 0 && (
          <span className="notification-badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-panel">

          <div className="notification-header">
            <div>
              <h3>Notifications</h3>
              <p>
                {unreadCount} unread notification(s)
              </p>
            </div>

            <button
              className="notification-close"
              onClick={() => setIsOpen(false)}
            >
              <X size={19} />
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              className="mark-all-read"
              onClick={markAllAsRead}
            >
              <CheckCheck size={15} />
              Mark all as read
            </button>
          )}

          <div className="notification-list">

            {loading ? (
              <p className="notification-empty">
                Loading notifications...
              </p>
            ) : notifications.length === 0 ? (
              <p className="notification-empty">
                You're all caught up! No notifications yet.
              </p>
            ) : (
              notifications.map(notification => (
                <div
                  key={notification.id}
                  className={`notification-item ${
                    notification.is_read ? 'read' : 'unread'
                  }`}
                >
                  <div className="notification-content">
                    <strong>{notification.title}</strong>

                    <p>{notification.message}</p>

                    <small>
                      {new Date(
                        notification.created_at
                      ).toLocaleString()}
                    </small>
                  </div>

                  {!notification.is_read && (
                    <button
                      className="notification-read-button"
                      onClick={() => markAsRead(notification.id)}
                    >
                      Mark read
                    </button>
                  )}
                </div>
              ))
            )}

          </div>
        </div>
      )}

    </div>
  );
}

export default Notifications;