import api from './api';

export const notificationService = {
  async getNotifications() {
    const res = await api.get('/api/notifications');
    return res.data;
  },

  async getUnreadCount() {
    const res = await api.get('/api/notifications/unread-count');
    return res.data;
  },

  async markRead(notificationId) {
    const res = await api.put(`/api/notifications/${notificationId}/read`);
    return res.data;
  },

  async markAllRead() {
    const res = await api.put('/api/notifications/mark-all-read');
    return res.data;
  }
};
