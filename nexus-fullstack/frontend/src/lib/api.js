const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiClient {
  constructor() {
    this.baseUrl = BASE_URL;
  }

  getToken() {
    return localStorage.getItem('nexus_access_token');
  }

  setTokens(accessToken, refreshToken) {
    localStorage.setItem('nexus_access_token', accessToken);
    if (refreshToken) localStorage.setItem('nexus_refresh_token', refreshToken);
  }

  clearTokens() {
    localStorage.removeItem('nexus_access_token');
    localStorage.removeItem('nexus_refresh_token');
  }

  async request(endpoint, options = {}) {
    const token = this.getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    const res = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include',
    });

    // Auto-refresh token on 401
    if (res.status === 401 && !options._retry) {
      const refreshed = await this.refreshAccessToken();
      if (refreshed) {
        return this.request(endpoint, { ...options, _retry: true });
      }
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw { status: res.status, message: data.error || data.message || 'Request failed', data };
    return data;
  }

  async refreshAccessToken() {
    const refreshToken = localStorage.getItem('nexus_refresh_token');
    if (!refreshToken) return false;

    try {
      const res = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) { this.clearTokens(); return false; }
      const { accessToken, refreshToken: newRefresh } = await res.json();
      this.setTokens(accessToken, newRefresh);
      return true;
    } catch {
      this.clearTokens();
      return false;
    }
  }

  get(url, options) { return this.request(url, { method: 'GET', ...options }); }
  post(url, body, options) { return this.request(url, { method: 'POST', body: JSON.stringify(body), ...options }); }
  patch(url, body, options) { return this.request(url, { method: 'PATCH', body: JSON.stringify(body), ...options }); }
  delete(url, options) { return this.request(url, { method: 'DELETE', ...options }); }

  // ─── Auth ────────────────────────────────────────────────────────────────
  auth = {
    register: (data) => this.post('/auth/register', data),
    verifyEmail: (data) => this.post('/auth/verify-email', data),
    resendOtp: (data) => this.post('/auth/resend-otp', data),
    login: (data) => this.post('/auth/login', data),
    verifyLoginOtp: (data) => this.post('/auth/verify-login-otp', data),
    logout: (refreshToken) => this.post('/auth/logout', { refreshToken }),
    me: () => this.get('/auth/me'),
    forgotPassword: (email) => this.post('/auth/forgot-password', { email }),
    resetPassword: (data) => this.post('/auth/reset-password', data),
    refresh: () => this.refreshAccessToken(),
  };

  // ─── Users ───────────────────────────────────────────────────────────────
  users = {
    search: (q, page = 1) => this.get(`/users/search?q=${encodeURIComponent(q)}&page=${page}`),
    getProfile: (userId) => this.get(`/users/${userId}`),
    updateProfile: (data) => this.patch('/users/me/profile', data),
    changePassword: (data) => this.patch('/users/me/password', data),
    getSuggestions: () => this.get('/users/me/suggestions'),
    deactivate: () => this.delete('/users/me'),
  };

  // ─── Jobs ────────────────────────────────────────────────────────────────
  jobs = {
    list: (params = {}) => this.get(`/jobs?${new URLSearchParams(params)}`),
    categories: () => this.get('/jobs/categories'),
    get: (id) => this.get(`/jobs/${id}`),
    apply: (id) => this.post(`/jobs/${id}/apply`),
    save: (id) => this.post(`/jobs/${id}/save`),
    saved: () => this.get('/jobs/me/saved'),
    post: (data) => this.post('/jobs', data),
  };

  // ─── Network ─────────────────────────────────────────────────────────────
  network = {
    connections: () => this.get('/network/connections'),
    requests: () => this.get('/network/requests'),
    connect: (userId) => this.post(`/network/connect/${userId}`),
    accept: (userId) => this.post(`/network/accept/${userId}`),
    remove: (userId) => this.delete(`/network/connect/${userId}`),
    follow: (userId) => this.post(`/network/follow/${userId}`),
  };

  // ─── Messages ────────────────────────────────────────────────────────────
  messages = {
    conversations: () => this.get('/messages/conversations'),
    getThread: (userId, page = 1) => this.get(`/messages/${userId}?page=${page}`),
    send: (userId, content) => this.post(`/messages/${userId}`, { content }),
    delete: (messageId) => this.delete(`/messages/${messageId}`),
  };

  // ─── Posts ───────────────────────────────────────────────────────────────
  posts = {
    feed: (page = 1) => this.get(`/posts/feed?page=${page}`),
    create: (data) => this.post('/posts', data),
    get: (id) => this.get(`/posts/${id}`),
    like: (id) => this.post(`/posts/${id}/like`),
    comment: (id, content) => this.post(`/posts/${id}/comments`, { content }),
    delete: (id) => this.delete(`/posts/${id}`),
  };

  // ─── Notifications ────────────────────────────────────────────────────────
  notifications = {
    list: (page = 1) => this.get(`/notifications?page=${page}`),
    markRead: (id) => this.patch(`/notifications/${id}/read`),
    markAllRead: () => this.patch('/notifications/read-all'),
  };

  // ─── Settings ─────────────────────────────────────────────────────────────
  settings = {
    get: () => this.get('/settings'),
    update: (data) => this.patch('/settings', data),
    toggle2FA: () => this.post('/settings/2fa/toggle'),
  };

  // ─── Static Pages ─────────────────────────────────────────────────────────
  // Groups
  groups = {
    list: (params = {}) => this.get(`/groups?${new URLSearchParams(params)}`),
    myGroups: () => this.get('/groups/my-groups'),
    get: (id) => this.get(`/groups/${id}`),
    create: (data) => this.post('/groups', data),
    update: (id, data) => this.patch(`/groups/${id}`, data),
    delete: (id) => this.delete(`/groups/${id}`),
    join: (id) => this.post(`/groups/${id}/join`),
    leave: (id) => this.post(`/groups/${id}/leave`),
    members: (id) => this.get(`/groups/${id}/members`),
    createPost: (id, data) => this.post(`/groups/${id}/posts`, data),
    likePost: (groupId, postId) => this.post(`/groups/${groupId}/posts/${postId}/like`),
    commentPost: (groupId, postId, content) => this.post(`/groups/${groupId}/posts/${postId}/comments`, { content }),
    deletePost: (groupId, postId) => this.delete(`/groups/${groupId}/posts/${postId}`),
    approveRequest: (groupId, userId) => this.post(`/groups/${groupId}/requests/${userId}/approve`),
    rejectRequest: (groupId, userId) => this.post(`/groups/${groupId}/requests/${userId}/reject`),
    updateMemberRole: (groupId, userId, role) => this.patch(`/groups/${groupId}/members/${userId}/role`, { role }),
    removeMember: (groupId, userId) => this.delete(`/groups/${groupId}/members/${userId}`),
  };

  // Endorsements
  endorsements = {
    endorse: (userId, skill) => this.post(`/users/${userId}/endorse`, { skill }),
    getEndorsements: (userId) => this.get(`/users/${userId}/endorsements`),
  };

  // Upload
  upload = {
    avatar: (image) => this.post('/upload/avatar', { image }),
    cover: (image) => this.post('/upload/cover', { image }),
    removeAvatar: () => this.delete('/upload/avatar'),
  };

  // Recruiter
  recruiter = {
    myJobs: () => this.get('/recruiter/jobs'),
    getApplicants: (jobId) => this.get(`/recruiter/jobs/${jobId}/applicants`),
    toggleJob: (jobId, isActive) => this.patch(`/recruiter/jobs/${jobId}`, { isActive }),
    deleteJob: (jobId) => this.delete(`/recruiter/jobs/${jobId}`),
  };

  pages = {
    about: () => this.get('/about'),
    blog: () => this.get('/blog'),
    blogPost: (slug) => this.get(`/blog/${slug}`),
    careers: () => this.get('/careers'),
    press: () => this.get('/press'),
    help: () => this.get('/help'),
    privacy: () => this.get('/privacy'),
    terms: () => this.get('/terms'),
    security: () => this.get('/security'),
    contact: () => this.get('/contact'),
    sendContact: (data) => this.post('/contact', data),
  };
}

const api = new ApiClient();
export default api;
