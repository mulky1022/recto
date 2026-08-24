import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { useNotification } from '../context/NotificationContext';

export const NotificationsPage = () => {
  const { notifications, fetchNotifications, markAsRead, markAllAsRead } = useNotification();
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return !n.read;
    return true;
  });

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'follow':
        return { icon: 'person_add', color: 'text-secondary bg-secondary-fixed' };
      case 'post_like':
      case 'comment_like':
        return { icon: 'thumb_up', color: 'text-primary bg-primary-fixed' };
      case 'comment':
      case 'reply':
        return { icon: 'chat', color: 'text-tertiary-container bg-tertiary-fixed' };
      default:
        return { icon: 'notifications', color: 'text-outline bg-surface-container' };
    }
  };

  const getTargetLink = (n) => {
    if (n.type === 'follow') return `/u/${n.sender?.username}`;
    if (n.reference_id && n.reference_id.startsWith('p-')) return `/p/${n.reference_id}`;
    return '#';
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline-lg text-2xl sm:text-3xl font-black text-on-surface mb-1.5">
            Notifications Center
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Stay updated with likes, replies, new followers, and discussions.
          </p>
        </div>

        <button
          onClick={markAllAsRead}
          className="px-5 py-2.5 rounded-full border border-outline-variant text-on-surface hover:bg-surface-container-low font-semibold text-xs transition-colors shrink-0"
        >
          Mark all as read
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
            filter === 'all'
              ? 'bg-primary text-on-primary shadow-sm'
              : 'bg-surface-container-lowest border border-outline-variant/30 text-on-surface hover:border-primary'
          }`}
        >
          All Activity ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
            filter === 'unread'
              ? 'bg-primary text-on-primary shadow-sm'
              : 'bg-surface-container-lowest border border-outline-variant/30 text-on-surface hover:border-primary'
          }`}
        >
          Unread Only ({notifications.filter((n) => !n.read).length})
        </button>
      </div>

      {/* Notification List */}
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl overflow-hidden shadow-sm divide-y divide-outline-variant/20">
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map((n) => {
            const { icon, color } = getNotificationIcon(n.type);
            return (
              <Link
                key={n.id}
                to={getTargetLink(n)}
                onClick={() => !n.read && markAsRead(n.id)}
                className={`flex items-center gap-4 p-4 sm:p-5 hover:bg-surface-container-low/60 transition-colors ${
                  !n.read ? 'bg-primary-fixed/20' : ''
                }`}
              >
                {/* Notification Icon Badge */}
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${color}`}>
                  <span className="material-symbols-outlined text-xl">{icon}</span>
                </div>

                {/* Sender Avatar */}
                <img
                  src={n.sender?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                  alt={n.sender?.display_name}
                  className="w-10 h-10 rounded-full object-cover border border-outline-variant/30 shrink-0"
                />

                {/* Message Body */}
                <div className="flex-1 min-w-0">
                  <p className="text-body-md text-on-surface leading-snug">
                    <span className="font-bold text-on-surface hover:underline">
                      {n.sender?.display_name}
                    </span>{' '}
                    <span className="text-on-surface-variant">{n.message}</span>
                  </p>
                  <p className="text-xs text-outline mt-0.5">
                    {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                  </p>
                </div>

                {/* Unread Indicator Dot */}
                {!n.read && (
                  <span className="w-2.5 h-2.5 bg-primary rounded-full shrink-0"></span>
                )}
              </Link>
            );
          })
        ) : (
          <div className="p-12 text-center text-outline">
            <span className="material-symbols-outlined text-4xl mb-2">notifications_none</span>
            <p className="text-body-md">No notifications found.</p>
          </div>
        )}
      </div>

    </div>
  );
};
