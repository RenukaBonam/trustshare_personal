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
    // Explicitly tell Axios this is JSON
    const res = await api.get('/files/list', {
      headers: { 'Accept': 'application/json' }
    });
    return res.data;
  },

  delete: async (fileId) => {
    const res = await api.delete(`/files/${fileId}`);
    return res.data;
  },

  download: async (fileId) => {
    // Explicitly tell Axios this is a Blob (Binary file)
    const res = await api.get(`/files/${fileId}/download`, {
      responseType: 'blob',
    });
    return res;
  },

  share: async (fileId) => {
    const res = await api.post(`/files/${fileId}/share`);
    return res.data;
  },

    revokeShare: async (fileId) => {
    const res = await api.post(`/files/${fileId}/revoke-share`);
    return res.data;
  },
};
