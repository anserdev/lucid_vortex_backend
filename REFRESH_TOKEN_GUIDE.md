# 🔄 Refresh Token Implementation Guide

## ✅ **Refresh Token System Successfully Implemented!**

Your backend now includes a complete refresh token system that solves the login persistence issue. Users will no longer need to log in repeatedly!

## 🔄 **How Refresh Tokens Work**

### **Token Types**
1. **Access Token** (Short-lived: 15 minutes)
   - Used for API authentication
   - Expires quickly for security
   - Sent in Authorization header

2. **Refresh Token** (Long-lived: 30 days)
   - Used to get new access tokens
   - Stored securely in database
   - Never sent with API requests

### **Authentication Flow**
1. **Login/Register** → Get both access token + refresh token
2. **API Requests** → Use access token
3. **Access Token Expires** → Use refresh token to get new access token
4. **Continue Using App** → No re-login required

## 🎯 **New API Endpoints**

### **1. Login/Register (Updated)**
```http
POST /api/auth/login
POST /api/auth/register
```

**Response:**
```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "a1b2c3d4e5f6...",
  "user": {
    "_id": "user_id",
    "username": "user123",
    "email": "tester@gmail.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "expiresIn": "15m"
}
```

### **2. Refresh Access Token**
```http
POST /api/auth/refresh
```

**Request:**
```json
{
  "refreshToken": "a1b2c3d4e5f6..."
}
```

**Response:**
```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": "15m"
}
```

### **3. Logout (Updated)**
```http
POST /api/auth/logout
```

**Request:**
```json
{
  "refreshToken": "a1b2c3d4e5f6..."
}
```

### **4. Logout from All Devices**
```http
POST /api/auth/logout-all
```

## 📱 **Frontend Implementation**

### **React Native Authentication Hook**
```javascript
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const useAuth = () => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load tokens from storage on app start
  useEffect(() => {
    loadTokens();
  }, []);

  const loadTokens = async () => {
    try {
      const storedAccessToken = await AsyncStorage.getItem('accessToken');
      const storedRefreshToken = await AsyncStorage.getItem('refreshToken');
      const storedUser = await AsyncStorage.getItem('user');

      if (storedAccessToken && storedRefreshToken && storedUser) {
        setAccessToken(storedAccessToken);
        setRefreshToken(storedRefreshToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Error loading tokens:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (identifier, password) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ identifier, password })
      });

      const data = await response.json();
      
      if (data.success) {
        // Store tokens and user data
        await AsyncStorage.setItem('accessToken', data.accessToken);
        await AsyncStorage.setItem('refreshToken', data.refreshToken);
        await AsyncStorage.setItem('user', JSON.stringify(data.user));
        
        setAccessToken(data.accessToken);
        setRefreshToken(data.refreshToken);
        setUser(data.user);
        
        return { success: true };
      } else {
        return { success: false, message: data.message };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Network error' };
    }
  };

  const refreshAccessToken = async () => {
    try {
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ refreshToken })
      });

      const data = await response.json();
      
      if (data.success) {
        // Update access token
        await AsyncStorage.setItem('accessToken', data.accessToken);
        setAccessToken(data.accessToken);
        return { success: true, accessToken: data.accessToken };
      } else {
        // Refresh token is invalid, need to login again
        await logout();
        return { success: false, message: 'Session expired' };
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      await logout();
      return { success: false, message: 'Network error' };
    }
  };

  const logout = async () => {
    try {
      // Call logout API if we have refresh token
      if (refreshToken) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
          },
          body: JSON.stringify({ refreshToken })
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage
      await AsyncStorage.removeItem('accessToken');
      await AsyncStorage.removeItem('refreshToken');
      await AsyncStorage.removeItem('user');
      
      setAccessToken(null);
      setRefreshToken(null);
      setUser(null);
    }
  };

  const logoutAll = async () => {
    try {
      await fetch('/api/auth/logout-all', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
    } catch (error) {
      console.error('Logout all error:', error);
    } finally {
      await logout();
    }
  };

  return {
    user,
    accessToken,
    loading,
    login,
    logout,
    logoutAll,
    refreshAccessToken
  };
};

export default useAuth;
```

### **API Service with Automatic Token Refresh**
```javascript
class ApiService {
  constructor() {
    this.baseURL = 'http://localhost:3000/api';
    this.accessToken = null;
    this.refreshToken = null;
  }

  setTokens(accessToken, refreshToken) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    // Add authorization header if we have access token
    if (this.accessToken) {
      options.headers = {
        ...options.headers,
        'Authorization': `Bearer ${this.accessToken}`
      };
    }

    try {
      const response = await fetch(url, options);
      
      // If token is expired, try to refresh
      if (response.status === 401 && this.refreshToken) {
        const refreshResult = await this.refreshAccessToken();
        
        if (refreshResult.success) {
          // Retry the original request with new token
          options.headers = {
            ...options.headers,
            'Authorization': `Bearer ${refreshResult.accessToken}`
          };
          
          const retryResponse = await fetch(url, options);
          return await retryResponse.json();
        } else {
          // Refresh failed, need to login again
          throw new Error('Session expired');
        }
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  }

  async refreshAccessToken() {
    try {
      const response = await fetch(`${this.baseURL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ refreshToken: this.refreshToken })
      });

      const data = await response.json();
      
      if (data.success) {
        this.accessToken = data.accessToken;
        return { success: true, accessToken: data.accessToken };
      } else {
        return { success: false };
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      return { success: false };
    }
  }

  // API methods
  async getIntuitions() {
    return this.request('/intuitions/challenges');
  }

  async createIntuition(formData) {
    return this.request('/intuitions', {
      method: 'POST',
      body: formData
    });
  }

  async submitResponse(intuitionId, response) {
    return this.request(`/intuitions/${intuitionId}/responses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ response })
    });
  }
}

export default new ApiService();
```

### **App.js with Authentication Context**
```javascript
import React, { createContext, useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import useAuth from './hooks/useAuth';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const auth = useAuth();

  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return context;
};

const App = () => {
  return (
    <AuthProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
};

const AppNavigator = () => {
  const { user, loading } = useAuthContext();

  if (loading) {
    return <LoadingScreen />;
  }

  return user ? <MainNavigator /> : <AuthNavigator />;
};
```

## 🔧 **Testing the Refresh Token System**

### **Test Login Flow**
```bash
# 1. Login to get tokens
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "identifier": "testuser",
    "password": "password123"
  }'

# Response will include accessToken and refreshToken
```

### **Test Token Refresh**
```bash
# 2. Use refresh token to get new access token
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "your_refresh_token_here"
  }'
```

### **Test API with Access Token**
```bash
# 3. Use access token for API calls
curl -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  http://localhost:3000/api/intuitions/challenges
```

## 🎯 **Security Features**

### **Token Management**
- ✅ **Access tokens expire** in 15 minutes
- ✅ **Refresh tokens expire** in 30 days
- ✅ **Multiple devices** supported per user
- ✅ **Token invalidation** on logout
- ✅ **Device tracking** for security

### **Database Storage**
- ✅ **Refresh tokens stored** securely in database
- ✅ **Automatic cleanup** of expired tokens
- ✅ **User association** for token management
- ✅ **Device information** tracking

## 📊 **Environment Variables**

### **Updated .env Configuration**
```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=15m
REFRESH_TOKEN_EXPIRE=30d
```

## 🚀 **Benefits**

### **For Users**
- ✅ **No repeated logins** - Stay logged in for 30 days
- ✅ **Seamless experience** - Automatic token refresh
- ✅ **Multiple devices** - Login once, use everywhere
- ✅ **Secure logout** - Logout from specific device or all devices

### **For Developers**
- ✅ **Automatic handling** - No manual token management
- ✅ **Error handling** - Graceful session expiration
- ✅ **Security** - Short-lived access tokens
- ✅ **Scalability** - Support for multiple devices

## 🔗 **API Documentation**

### **Swagger UI Updated**
- **Access Swagger**: `http://localhost:3000/api-docs`
- **Test endpoints**: All auth endpoints include refresh token support
- **Updated schemas**: AuthResponse now includes accessToken and refreshToken

## 🎯 **Next Steps**

1. **Update your frontend** to use the new authentication flow
2. **Implement token storage** using AsyncStorage or similar
3. **Add automatic token refresh** to your API service
4. **Test the complete flow** from login to token refresh
5. **Add logout functionality** to your app

---

**🎉 Your refresh token system is now fully implemented and ready for production!**

**Users will no longer need to log in repeatedly - they'll stay authenticated for 30 days with automatic token refresh!** 