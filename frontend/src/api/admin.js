import api from './client';

export const adminAPI = {
  getStats: async () => {
    const res = await api.get('/admin/stats');
    return res.data;
  },

  getUsers: async () => {
    const res = await api.get('/admin/users');
    return res.data;
  },

  getAllFiles: async () => {
    const res = await api.get('/admin/files');
    return res.data;
  },

  updateUserRole: async (userId, role) => {
    const res = await api.patch(`/admin/users/${userId}/role`, { role });
    return res.data;
  },

  deleteFile: async (fileId) => {
    const res = await api.delete(`/admin/files/${fileId}`);
    return res.data;
  },

  getAuditLogs: async () => {
    const res = await api.get('/admin/audit-logs');
    return res.data;
  },

  getAnalytics: async () => {
    const res = await api.get('/admin/analytics');
    return res.data;
  },

  getSuspiciousActivity: async () => {
    const res = await api.get('/admin/suspicious-activity');
    return res.data;
  },
};