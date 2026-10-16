import api from './client';

export const filesAPI = {
  upload: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const res = await api.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  list: async () => {
    const res = await api.get('/files/list');
    return res.data;
  },

  delete: async (fileId) => {
    const res = await api.delete(`/files/${fileId}`);
    return res.data;
  },

  download: async (fileId) => {
    const res = await api.get(`/files/${fileId}/download`);
    return res.data;
  },
};