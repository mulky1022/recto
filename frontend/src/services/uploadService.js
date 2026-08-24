import api from './api';

export const uploadService = {
  async uploadImage(file, onProgress) {
    const formData = new FormData();
    formData.append('file', file);

    const res = await api.post('/api/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percent);
        }
      },
    });
    return res.data;
  }
};
