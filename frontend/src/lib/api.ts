// API service functions for communicating with the backend

const API_BASE = '/api';

// Generic API request function
async function apiRequest<T>(
  endpoint: string, 
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
}

// Auth API
export const authAPI = {
  signup: (data: any) => 
    apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  login: (data: any) => 
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  getCurrentUser: () => 
    apiRequest('/auth/me'),
};

// Users API
export const usersAPI = {
  getAll: (params?: any) => 
    apiRequest(`/users?${new URLSearchParams(params)}`),
  
  getById: (id: number) => 
    apiRequest(`/users/${id}`),
  
  update: (id: number, data: any) => 
    apiRequest(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  
  delete: (id: number) => 
    apiRequest(`/users/${id}`, {
      method: 'DELETE',
    }),
};

// Feed API
export const feedAPI = {
  getAll: (params?: any) => 
    apiRequest(`/feed?${new URLSearchParams(params)}`),
  
  getById: (id: number) => 
    apiRequest(`/feed/${id}`),
  
  create: (data: any) => 
    apiRequest('/feed', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  like: (id: number) => 
    apiRequest(`/feed/${id}/like`, {
      method: 'POST',
    }),
  
  comment: (id: number, data: any) => 
    apiRequest(`/feed/${id}/comments`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  share: (id: number) => 
    apiRequest(`/feed/${id}/share`, {
      method: 'POST',
    }),
};

// Jobs API
export const jobsAPI = {
  getAll: (params?: any) => 
    apiRequest(`/jobs?${new URLSearchParams(params)}`),
  
  getById: (id: number) => 
    apiRequest(`/jobs/${id}`),
  
  getRecommendations: (userId: number) => 
    apiRequest(`/jobs/recommendations/user/${userId}`),
  
  apply: (id: number, data: any) => 
    apiRequest(`/jobs/${id}/apply`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  getStats: () => 
    apiRequest('/jobs/stats/overview'),
  
  getPopularSkills: () => 
    apiRequest('/jobs/skills/popular'),
};

// Profile API
export const profileAPI = {
  getById: (id: number) => 
    apiRequest(`/profile/${id}`),
  
  update: (id: number, data: any) => 
    apiRequest(`/profile/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  
  getSkills: (id: number) => 
    apiRequest(`/profile/${id}/skills`),
  
  addSkill: (id: number, skill: string) => 
    apiRequest(`/profile/${id}/skills`, {
      method: 'POST',
      body: JSON.stringify({ skill }),
    }),
  
  removeSkill: (id: number, skill: string) => 
    apiRequest(`/profile/${id}/skills/${skill}`, {
      method: 'DELETE',
    }),
  
  getExperience: (id: number) => 
    apiRequest(`/profile/${id}/experience`),
  
  addExperience: (id: number, data: any) => 
    apiRequest(`/profile/${id}/experience`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  getEducation: (id: number) => 
    apiRequest(`/profile/${id}/education`),
  
  addEducation: (id: number, data: any) => 
    apiRequest(`/profile/${id}/education`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  getCertifications: (id: number) => 
    apiRequest(`/profile/${id}/certifications`),
  
  addCertification: (id: number, data: any) => 
    apiRequest(`/profile/${id}/certifications`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Messages API
export const messagesAPI = {
  getConversations: (params?: any) => 
    apiRequest(`/messages/conversations?${new URLSearchParams(params)}`),
  
  getConversation: (id: number) => 
    apiRequest(`/messages/conversations/${id}`),
  
  getMessages: (conversationId: number, params?: any) => 
    apiRequest(`/messages/conversations/${conversationId}/messages?${new URLSearchParams(params)}`),
  
  sendMessage: (conversationId: number, data: any) => 
    apiRequest(`/messages/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  createConversation: (data: any) => 
    apiRequest('/messages/conversations', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  markAsRead: (id: number) => 
    apiRequest(`/messages/conversations/${id}/read`, {
      method: 'PUT',
    }),
  
  getUnreadCount: () => 
    apiRequest('/messages/conversations/unread/count'),
  
  searchConversations: (query: string, limit?: number) => 
    apiRequest(`/messages/conversations/search?query=${query}&limit=${limit || 20}`),
};

// News API
export const newsAPI = {
  getAll: (params?: any) => 
    apiRequest(`/news?${new URLSearchParams(params)}`),
  
  getById: (id: number) => 
    apiRequest(`/news/${id}`),
  
  getCategories: () => 
    apiRequest('/news/categories/list'),
  
  getSources: () => 
    apiRequest('/news/sources/list'),
  
  getTrending: () => 
    apiRequest('/news/trending'),
  
  search: (query: string, limit?: number) => 
    apiRequest(`/news/search?query=${query}&limit=${limit || 20}`),
};

// Community API
export const communityAPI = {
  getPosts: (params?: any) => 
    apiRequest(`/community/posts?${new URLSearchParams(params)}`),
  
  getPost: (id: number) => 
    apiRequest(`/community/posts/${id}`),
  
  createPost: (data: any) => 
    apiRequest('/community/posts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  likePost: (id: number) => 
    apiRequest(`/community/posts/${id}/like`, {
      method: 'POST',
    }),
  
  commentPost: (id: number, data: any) => 
    apiRequest(`/community/posts/${id}/comments`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  sharePost: (id: number) => 
    apiRequest(`/community/posts/${id}/share`, {
      method: 'POST',
    }),
  
  getTrending: () => 
    apiRequest('/community/trending'),
  
  getGroups: (params?: any) => 
    apiRequest(`/community/groups?${new URLSearchParams(params)}`),
  
  getGroup: (name: string) => 
    apiRequest(`/community/groups/${name}`),
  
  joinGroup: (name: string, userId: number) => 
    apiRequest(`/community/groups/${name}/membership`, {
      method: 'POST',
      body: JSON.stringify({ action: 'join', userId }),
    }),
  
  leaveGroup: (name: string, userId: number) => 
    apiRequest(`/community/groups/${name}/membership`, {
      method: 'POST',
      body: JSON.stringify({ action: 'leave', userId }),
    }),
  
  searchPosts: (query: string, limit?: number) => 
    apiRequest(`/community/search?query=${query}&limit=${limit || 20}`),
  
  getStats: () => 
    apiRequest('/community/stats'),
};

// Explore API
export const exploreAPI = {
  getPeople: (params?: any) => 
    apiRequest(`/explore/people?${new URLSearchParams(params)}`),
  
  getPerson: (id: number) => 
    apiRequest(`/explore/people/${id}`),
  
  followPerson: (id: number, userId: number) => 
    apiRequest(`/explore/people/${id}/follow`, {
      method: 'POST',
      body: JSON.stringify({ action: 'follow', userId }),
    }),
  
  unfollowPerson: (id: number, userId: number) => 
    apiRequest(`/explore/people/${id}/follow`, {
      method: 'POST',
      body: JSON.stringify({ action: 'unfollow', userId }),
    }),
  
  getCompanies: (params?: any) => 
    apiRequest(`/explore/companies?${new URLSearchParams(params)}`),
  
  getCompany: (id: number) => 
    apiRequest(`/explore/companies/${id}`),
  
  followCompany: (id: number, userId: number) => 
    apiRequest(`/explore/companies/${id}/follow`, {
      method: 'POST',
      body: JSON.stringify({ action: 'follow', userId }),
    }),
  
  unfollowCompany: (id: number, userId: number) => 
    apiRequest(`/explore/companies/${id}/follow`, {
      method: 'POST',
      body: JSON.stringify({ action: 'unfollow', userId }),
    }),
  
  getEvents: (params?: any) => 
    apiRequest(`/explore/events?${new URLSearchParams(params)}`),
  
  getEvent: (id: number) => 
    apiRequest(`/explore/events/${id}`),
  
  rsvpEvent: (id: number, userId: number, action: string) => 
    apiRequest(`/explore/events/${id}/rsvp`, {
      method: 'POST',
      body: JSON.stringify({ action, userId }),
    }),
  
  getStats: () => 
    apiRequest('/explore/stats'),
  
  search: (query: string, category?: string, limit?: number) => 
    apiRequest(`/explore/search?query=${query}&category=${category || ''}&limit=${limit || 20}`),
};

// Connections API
export const connectionsAPI = {
  getSuggested: (userId: number) => 
    apiRequest(`/connections/suggested/${userId}`),
  
  getAll: (userId: number, params?: any) => 
    apiRequest(`/connections/${userId}?${new URLSearchParams(params)}`),
  
  sendRequest: (data: any) => 
    apiRequest('/connections/request', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  acceptRequest: (requestId: string, userId: number) => 
    apiRequest(`/connections/accept/${requestId}`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    }),
  
  declineRequest: (requestId: string, userId: number) => 
    apiRequest(`/connections/decline/${requestId}`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    }),
  
  removeConnection: (userId: number, connectionId: number) => 
    apiRequest(`/connections/${userId}/${connectionId}`, {
      method: 'DELETE',
    }),
  
  getRequests: (userId: number, params?: any) => 
    apiRequest(`/connections/${userId}/requests?${new URLSearchParams(params)}`),
  
  getMutual: (userId: number, otherUserId: number) => 
    apiRequest(`/connections/${userId}/mutual/${otherUserId}`),
  
  search: (userId: number, query: string, limit?: number) => 
    apiRequest(`/connections/${userId}/search?query=${query}&limit=${limit || 20}`),
  
  getStats: (userId: number) => 
    apiRequest(`/connections/${userId}/stats`),
};

// Health check
export const healthAPI = {
  check: () => apiRequest('/health'),
};
