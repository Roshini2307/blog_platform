import client from './client';

export const fetchPosts = (params = {}) =>
  client.get('/posts', { params }).then((r) => r.data);

export const fetchMyPosts = () => client.get('/posts/mine/all').then((r) => r.data);

export const fetchPost = (id) => client.get(`/posts/${id}`).then((r) => r.data);

export const createPost = (data) => client.post('/posts', data).then((r) => r.data);

export const updatePost = (id, data) => client.put(`/posts/${id}`, data).then((r) => r.data);

export const deletePost = (id) => client.delete(`/posts/${id}`).then((r) => r.data);
