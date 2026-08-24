import api from './api';

export const authService = {
  async register(data) {
    const res = await api.post('/api/auth/register', data);
    return res.data;
  },

  async login(data) {
    const res = await api.post('/api/auth/login', data);
    return res.data;
  },

  async getMe() {
    const res = await api.get('/api/auth/me');
    return res.data;
  },

  async logout() {
    try {
      await api.post('/api/auth/logout');
    } catch (e) {
      // Ignore errors on logout
    }
  },

  async changePassword(data) {
    const res = await api.put('/api/auth/change-password', data);
    return res.data;
  }
};
