import api from './api';

export const messageService = {
  async getConversations() {
    const res = await api.get('/api/messages/conversations');
    return res.data;
  },

  async getMessages(otherUserId) {
    const res = await api.get(`/api/messages/conversations/${otherUserId}/messages`);
    return res.data;
  },

  async sendMessage(receiverId, content) {
    const res = await api.post('/api/messages', {
      receiver_id: receiverId,
      content,
    });
    return res.data;
  }
};
