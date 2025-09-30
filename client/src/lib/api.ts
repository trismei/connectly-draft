import { apiRequest } from "./queryClient";

export const api = {
  auth: {
    getCurrentUser: () => fetch("/api/auth/me").then(res => res.json()),
  },
  
  posts: {
    getPosts: (userId?: string, limit?: number, offset?: number) => {
      const params = new URLSearchParams();
      if (userId) params.append("userId", userId);
      if (limit) params.append("limit", limit.toString());
      if (offset) params.append("offset", offset.toString());
      
      return fetch(`/api/posts?${params}`).then(res => res.json());
    },
    
    createPost: (data: { content: string; privacy: string; imageUrl?: string; videoUrl?: string }) =>
      apiRequest("POST", "/api/posts", data).then(res => res.json()),
    
    deletePost: (id: string) =>
      apiRequest("DELETE", `/api/posts/${id}`).then(res => res.json()),
  },
  
  comments: {
    getComments: (postId: string) =>
      fetch(`/api/posts/${postId}/comments`).then(res => res.json()),
    
    createComment: (postId: string, content: string) =>
      apiRequest("POST", `/api/posts/${postId}/comments`, { content }).then(res => res.json()),
  },
  
  likes: {
    likePost: (postId: string) =>
      apiRequest("POST", `/api/posts/${postId}/like`).then(res => res.json()),
    
    unlikePost: (postId: string) =>
      apiRequest("DELETE", `/api/posts/${postId}/like`).then(res => res.json()),
  },
  
  follows: {
    followUser: (userId: string) =>
      apiRequest("POST", `/api/users/${userId}/follow`).then(res => res.json()),
    
    unfollowUser: (userId: string) =>
      apiRequest("DELETE", `/api/users/${userId}/follow`).then(res => res.json()),
    
    getFollowers: (userId: string) =>
      fetch(`/api/users/${userId}/followers`).then(res => res.json()),
    
    getFollowing: (userId: string) =>
      fetch(`/api/users/${userId}/following`).then(res => res.json()),
  },
  
  users: {
    getUsers: (search?: string, limit?: number, offset?: number) => {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (limit) params.append("limit", limit.toString());
      if (offset) params.append("offset", offset.toString());
      
      return fetch(`/api/users?${params}`, { credentials: "include" }).then(res => res.json());
    },
    
    getStats: (userId: string) =>
      fetch(`/api/users/${userId}/stats`).then(res => res.json()),
  },
};
