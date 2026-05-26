import React, { createContext, useState, useEffect, useCallback, useRef } from 'react';
import apiClient from '../services/apiClient';

export interface UserDto {
  id: string;
  username: string;
  email: string;
  displayName?: string;
  role: string;
  avatarUrl?: string;
  isActive: boolean;
}

interface AuthContextType {
  user: UserDto | null;
  accessToken: string | null;
  loading: boolean;
  login: (accessToken: string, refreshToken: string, user: UserDto) => void;
  logout: () => Promise<void>;
  updateUser: (updatedUser: UserDto) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'warning') => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning';
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserDto | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  
  const refreshTimeoutRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const login = useCallback((token: string, refreshToken: string, userData: UserDto) => {
    setAccessToken(token);
    setUser(userData);
    localStorage.setItem('accessToken', token);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(userData));
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    // Set up auto-refresh timer (refresh 1 minute before expiry)
    setupRefreshTimer(token);
  }, []);

  const logout = useCallback(async () => {
    try {
      const storedRefreshToken = localStorage.getItem('refreshToken');
      if (storedRefreshToken) {
        await apiClient.post('/auth/logout', { token: storedRefreshToken });
      }
    } catch (e) {
      console.warn("Failed to notify backend of logout:", e);
    } finally {
      setAccessToken(null);
      setUser(null);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      delete apiClient.defaults.headers.common['Authorization'];
      
      if (refreshTimeoutRef.current) {
        window.clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = null;
      }
      showToast('Logged out successfully', 'success');
    }
  }, [showToast]);

  const updateUser = useCallback((updatedUserData: UserDto) => {
    setUser(updatedUserData);
    localStorage.setItem('user', JSON.stringify(updatedUserData));
  }, []);

  // Parse JWT expiry to schedule refresh
  const setupRefreshTimer = useCallback((token: string) => {
    if (refreshTimeoutRef.current) {
      window.clearTimeout(refreshTimeoutRef.current);
    }
    
    try {
      const payloadBase64 = token.split('.')[1];
      let base64 = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4) {
        base64 += '=';
      }
      const decodedPayload = JSON.parse(atob(base64));
      const expiryTime = decodedPayload.exp * 1000; // milliseconds
      const remainingTime = expiryTime - Date.now();
      
      // Refresh 1 minute before expiry
      const refreshDelay = remainingTime - 60 * 1000;
      
      if (refreshDelay > 0) {
        refreshTimeoutRef.current = window.setTimeout(async () => {
          try {
            const currentRefreshToken = localStorage.getItem('refreshToken');
            if (currentRefreshToken) {
              const response = await apiClient.post('/auth/refresh', { token: currentRefreshToken });
              const { accessToken: newToken, refreshToken: newRefreshToken, user: newUserData } = response.data;
              login(newToken, newRefreshToken, newUserData);
              console.log("Tokens refreshed automatically");
            }
          } catch (err) {
            console.error("Auto refresh token failed:", err);
            logout();
          }
        }, refreshDelay);
      }
    } catch (e) {
      console.error("Error setting up refresh timer:", e);
    }
  }, [login, logout]);

  // Initial Auth State Recovery
  useEffect(() => {
    const initializeAuth = async () => {
      const storedAccessToken = localStorage.getItem('accessToken');
      const storedRefreshToken = localStorage.getItem('refreshToken');
      const storedUser = localStorage.getItem('user');

      if (storedAccessToken && storedRefreshToken && storedUser) {
        try {
          // Verify we have a working token / verify with backend
          apiClient.defaults.headers.common['Authorization'] = `Bearer ${storedAccessToken}`;
          
          // Test token by pulling current user profile
          const response = await apiClient.get('/auth/me');
          setUser(response.data);
          setAccessToken(storedAccessToken);
          setupRefreshTimer(storedAccessToken);
        } catch (e) {
          console.warn("Recovering session via refresh token...");
          try {
            // Access token might be expired, let's try refreshing it
            const response = await apiClient.post('/auth/refresh', { token: storedRefreshToken });
            const { accessToken: newToken, refreshToken: newRefreshToken, user: newUserData } = response.data;
            login(newToken, newRefreshToken, newUserData);
          } catch (refreshErr) {
            console.error("Session recovery failed, logging out:", refreshErr);
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
          }
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, [login, setupRefreshTimer]);

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, login, logout, updateUser, showToast }}>
      {children}
      
      {/* Dynamic Toast Messages */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </AuthContext.Provider>
  );
};
