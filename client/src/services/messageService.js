import api from './api.js';

export const fetchMessages = (userId) => api.get(`/messages/${userId}`);
export const sendMessageAPI = (receiverId, content, scheduledAt) =>
  api.post('/messages', { receiverId, content, ...(scheduledAt ? { scheduledAt } : {}) });
export const deleteMessageAPI = (msgId, deleteFor) =>
  api.delete(`/messages/${msgId}`, { data: { deleteFor } });
