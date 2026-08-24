import api from './api';

export const commentService = {
  async getComments(postId) {
    const res = await api.get(`/api/posts/${postId}/comments`);
    return res.data;
  },

  async createComment(postId, data) {
    const res = await api.post(`/api/posts/${postId}/comments`, data);
    return res.data;
  },

  async updateComment(commentId, data) {
    const res = await api.put(`/api/comments/${commentId}`, data);
    return res.data;
  },

  async deleteComment(commentId) {
    const res = await api.delete(`/api/comments/${commentId}`);
    return res.data;
  },

  async toggleLike(commentId) {
    const res = await api.post(`/api/comments/${commentId}/like`);
    return res.data;
  }
};
