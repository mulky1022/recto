import api from './api';

export const communityService = {
  async getCommunities({ category, search } = {}) {
    const params = {};
    if (category) params.category = category;
    if (search) params.search = search;
    const res = await api.get('/api/communities', { params });
    return res.data;
  },

  async getCommunity(idOrSlug) {
    const res = await api.get(`/api/communities/${idOrSlug}`);
    return res.data;
  },

  async createCommunity(data) {
    const res = await api.post('/api/communities', data);
    return res.data;
  },

  async joinCommunity(idOrSlug) {
    const res = await api.post(`/api/communities/${idOrSlug}/join`);
    return res.data;
  },

  async leaveCommunity(idOrSlug) {
    const res = await api.delete(`/api/communities/${idOrSlug}/join`);
    return res.data;
  }
};
