import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10s timeout
});

// Response interceptor to format errors and handle token expiration
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Check if error is 401 Unauthorized and request has not been retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');
      
      if (refreshToken) {
        try {
          // Attempt token refresh
          // Note: Avoid infinite loop by using standard axios to request refresh
          const response = await axios.post(
            `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/refresh`,
            { token: refreshToken }
          );
          
          const { accessToken: newToken, refreshToken: newRefreshToken, user: newUserData } = response.data;
          
          // Store new tokens
          localStorage.setItem('accessToken', newToken);
          localStorage.setItem('refreshToken', newRefreshToken);
          localStorage.setItem('user', JSON.stringify(newUserData));
          
          // Set authorization header in both current and all future requests
          apiClient.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
          originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
          
          // Retry the original request
          return apiClient(originalRequest);
        } catch (refreshError) {
          console.error("Token refresh failed in interceptor:", refreshError);
          // Token is dead, clear storage so AuthContext log out the user
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
      }
    }

    // Standardize error message returning format
    let errorMessage = 'An unexpected error occurred.';
    if (error.response?.data) {
      if (typeof error.response.data === 'string') {
        errorMessage = error.response.data;
      } else if (error.response.data.detail) {
        errorMessage = error.response.data.detail; // RFC 7807 problem details
      } else if (error.response.data.message) {
        errorMessage = error.response.data.message;
      } else if (error.response.data.errors) {
        // Validation errors dictionary
        const validationErrors = Object.values(error.response.data.errors).flat();
        if (validationErrors.length > 0) {
          errorMessage = validationErrors.join(' ');
        }
      }
    } else if (error.request) {
      errorMessage = 'No response received from server. Please check your internet connection.';
    }

    return Promise.reject(new Error(errorMessage));
  }
);

export default apiClient;
