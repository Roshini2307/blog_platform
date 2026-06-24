import client from './client';

export const fetchComments = (postId) =>
  client.get(`/posts/${postId}/comments`).then((r) => r.data);

export const createComment = (postId, data) =>
  client.post(`/posts/${postId}/comments`, data).then((r) => r.data);

export const updateComment = (commentId, data) =>
  client.put(`/comments/${commentId}`, data).then((r) => r.data);

export const deleteComment = (commentId) =>
  client.delete(`/comments/${commentId}`).then((r) => r.data);
