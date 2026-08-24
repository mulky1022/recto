import api from './api';

export const userService = {
  async getUserProfile(username) {
    const res = await api.get(`/api/users/${username}`);
    return res.data;
  },

  async updateProfile(data) {
    const res = await api.put('/api/users/me', data);
    return res.data;
  },

  async getSuggestedUsers() {
    const res = await api.get('/api/users/suggested');
    return res.data;
  },

  async getFollowers(username) {
    const res = await api.get(`/api/users/${username}/followers`);
    return res.data;
  },

  async getFollowing(username) {
    const res = await api.get(`/api/users/${username}/following`);
    return res.data;
  },

  async followUser(userId) {
    const res = await api.post(`/api/users/${userId}/follow`);
    return res.data;
  },

  async unfollowUser(userId) {
    const res = await api.delete(`/api/users/${userId}/follow`);
    return res.data;
  }
};
