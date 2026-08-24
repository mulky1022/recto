import api from './api';

export const postService = {
  async getPosts({ feedType = 'for_you', communityId, authorUsername, page = 1, pageSize = 10 } = {}) {
    const params = { feed_type: feedType, page, page_size: pageSize };
    if (communityId) params.community_id = communityId;
    if (authorUsername) params.author_username = authorUsername;
    const res = await api.get('/api/posts', { params });
    return res.data;
  },

  async getPost(postId) {
    const res = await api.get(`/api/posts/${postId}`);
    return res.data;
  },

  async createPost(data) {
    const res = await api.post('/api/posts', data);
    return res.data;
  },

  async updatePost(postId, data) {
    const res = await api.put(`/api/posts/${postId}`, data);
    return res.data;
  },

  async deletePost(postId) {
    const res = await api.delete(`/api/posts/${postId}`);
    return res.data;
  },

  async toggleLike(postId) {
    const res = await api.post(`/api/posts/${postId}/like`);
    return res.data;
  },

  async toggleSave(postId) {
    const res = await api.post(`/api/posts/${postId}/save`);
    return res.data;
  },

  async getSavedPosts() {
    const res = await api.get('/api/saved-posts');
    return res.data;
  }
};
