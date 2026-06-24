// Authentication Service
// Handles login, logout, token management, and user session

const AUTH_TOKEN_KEY = 'riddle:auth_token';
const USER_KEY = 'riddle:user';
const TOKEN_EXPIRY_KEY = 'riddle:token_expiry';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'user';
  createdAt: string;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface AuthResponse {
  user: AuthUser;
  token: string;
  expiresIn: number; // seconds
}

// Simulated user database
const users: AuthUser[] = [
  { id: '1', name: '管理员', email: 'admin@example.com', role: 'admin', createdAt: '2024-01-01' },
  { id: '2', name: '编辑', email: 'editor@example.com', role: 'editor', createdAt: '2024-01-02' },
  { id: '3', name: '用户', email: 'user@example.com', role: 'user', createdAt: '2024-01-03' },
];

const passwords: Record<string, string> = {
  'admin@example.com': 'admin123',
  'editor@example.com': 'editor123',
  'user@example.com': 'user123',
};

export const authService = {
  // Login with email and password
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const user = users.find(u => u.email === credentials.email);
    
    if (!user || passwords[credentials.email] !== credentials.password) {
      throw new Error('邮箱或密码错误');
    }

    // Generate a simple token (in production, use JWT)
    const token = `token_${Date.now()}_${Math.random().toString(36).substring(2)}`;
    const expiresIn = 24 * 60 * 60; // 24 hours in seconds
    const expiryTime = Date.now() + expiresIn * 1000;

    // Store in localStorage
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_EXPIRY_KEY, expiryTime.toString());

    return {
      user,
      token,
      expiresIn,
    };
  },

  // Logout and clear session
  logout(): void {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_EXPIRY_KEY);
  },

  // Get current user from localStorage
  getCurrentUser(): AuthUser | null {
    try {
      const userStr = localStorage.getItem(USER_KEY);
      if (!userStr) return null;
      
      const expiryStr = localStorage.getItem(TOKEN_EXPIRY_KEY);
      if (!expiryStr) return null;

      const expiryTime = parseInt(expiryStr, 10);
      if (Date.now() > expiryTime) {
        this.logout();
        return null;
      }

      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  // Get current token
  getToken(): string | null {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const expiryStr = localStorage.getItem(TOKEN_EXPIRY_KEY);
    
    if (!token || !expiryStr) return null;

    const expiryTime = parseInt(expiryStr, 10);
    if (Date.now() > expiryTime) {
      this.logout();
      return null;
    }

    return token;
  },

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.getToken() !== null;
  },

  // Check if user has specific role
  hasRole(role: 'admin' | 'editor' | 'user'): boolean {
    const user = this.getCurrentUser();
    return user?.role === role;
  },

  // Check if user has admin role
  isAdmin(): boolean {
    return this.hasRole('admin');
  },

  // Check if user can edit (admin or editor)
  canEdit(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'admin' || user?.role === 'editor';
  },

  // Refresh token (extend session)
  refreshToken(): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    const token = `token_${Date.now()}_${Math.random().toString(36).substring(2)}`;
    const expiresIn = 24 * 60 * 60; // 24 hours
    const expiryTime = Date.now() + expiresIn * 1000;

    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(TOKEN_EXPIRY_KEY, expiryTime.toString());

    return true;
  },
};
