import api from './api';

export const searchService = {
  async search(query) {
    if (!query || !query.trim()) {
      return { query: '', posts: [], communities: [], users: [] };
    }
    const res = await api.get('/api/search', { params: { q: query.trim() } });
    return res.data;
  }
};
