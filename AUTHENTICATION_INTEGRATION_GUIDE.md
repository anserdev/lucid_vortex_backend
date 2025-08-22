# 🔐 Authentication Integration Guide

## ✅ **Authentication Successfully Implemented!**

Your backend now has full JWT authentication integrated with all intuition endpoints. Here's what's been updated:

## 🔄 **Changes Made**

### **1. Routes Protection**
- ✅ **All intuition routes** now require authentication
- ✅ **JWT token** required in Authorization header
- ✅ **No more userId query parameters** needed

### **2. Controller Updates**
- ✅ **User identification** via `req.user.id` (from JWT token)
- ✅ **Ownership checks** for delete operations
- ✅ **Privacy controls** for intuition questions
- ✅ **Response tracking** with authenticated users

### **3. Swagger Documentation**
- ✅ **Bearer token authentication** added to all endpoints
- ✅ **Security schemes** configured
- ✅ **Request body schemas** updated (removed userId fields)

## 🔗 **API Endpoints (Now Protected)**

### **Authentication Endpoints**
```http
POST /api/auth/register    # Register new user
POST /api/auth/login       # Login user
GET  /api/auth/me          # Get current user profile
POST /api/auth/logout      # Logout user
```

### **Intuition Endpoints (All Protected)**
```http
POST   /api/intuitions                    # Create intuition
GET    /api/intuitions/challenges         # All challenges
GET    /api/intuitions/submitted          # User's responses
GET    /api/intuitions/hosted             # User's created
GET    /api/intuitions/my                 # User's intuitions
GET    /api/intuitions/:id                # Get specific intuition
POST   /api/intuitions/:id/responses      # Submit response
DELETE /api/intuitions/:id                # Delete intuition
GET    /api/intuitions/stats              # User statistics
```

## 🔑 **Authentication Flow**

### **1. User Registration**
```javascript
const registerUser = async (userData) => {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      username: 'myuser',
      email: 'tester@gmail.com',
      password: 'MyPass123',
      firstName: 'John',
      lastName: 'Doe'
    })
  });
  
  const data = await response.json();
  if (data.success) {
    // Store token
    localStorage.setItem('token', data.token);
    return data.user;
  }
};
```

### **2. User Login**
```javascript
const loginUser = async (identifier, password) => {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      identifier: 'myuser', // or email
      password: 'MyPass123'
    })
  });
  
  const data = await response.json();
  if (data.success) {
    // Store token
    localStorage.setItem('token', data.token);
    return data.user;
  }
};
```

### **3. Making Authenticated Requests**
```javascript
const makeAuthenticatedRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const response = await fetch(endpoint, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers
    }
  });
  
  return response.json();
};

// Example usage
const getChallenges = async () => {
  return await makeAuthenticatedRequest('/api/intuitions/challenges');
};

const createIntuition = async (formData) => {
  const token = localStorage.getItem('token');
  
  return await fetch('/api/intuitions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData // For file upload
  });
};
```

## 📱 **Frontend Integration Examples**

### **React/React Native Authentication Hook**
```javascript
import { useState, useEffect } from 'react';

const useAuth = () => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  const login = async (identifier, password) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password })
      });
      
      const data = await response.json();
      if (data.success) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('token', data.token);
        return data;
      }
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  const checkAuth = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const data = await response.json();
      if (data.success) {
        setUser(data.user);
      } else {
        logout();
      }
    } catch (error) {
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, [token]);

  return { user, token, login, logout, loading };
};
```

### **Protected Route Component**
```javascript
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return children;
};
```

### **API Service with Authentication**
```javascript
class ApiService {
  constructor() {
    this.baseURL = 'http://localhost:3000/api';
  }

  getHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  async request(endpoint, options = {}) {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers: this.getHeaders()
    });

    if (response.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/login';
      return;
    }

    return response.json();
  }

  // Intuition methods
  async getChallenges() {
    return this.request('/intuitions/challenges');
  }

  async getSubmitted() {
    return this.request('/intuitions/submitted');
  }

  async getHosted() {
    return this.request('/intuitions/hosted');
  }

  async createIntuition(formData) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${this.baseURL}/intuitions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    return response.json();
  }

  async submitResponse(intuitionId, response) {
    return this.request(`/intuitions/${intuitionId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ response })
    });
  }
}

const api = new ApiService();
```

## 🎯 **UI Flow Integration**

### **Login Screen**
```javascript
const LoginScreen = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();

  const handleLogin = async () => {
    const result = await login(identifier, password);
    if (result.success) {
      // Navigate to main app
      navigation.navigate('Main');
    }
  };

  return (
    <View>
      <TextInput 
        placeholder="Username or Email"
        value={identifier}
        onChangeText={setIdentifier}
      />
      <TextInput 
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <Button title="Login" onPress={handleLogin} />
    </View>
  );
};
```

### **Main App with Tabs**
```javascript
const MainApp = () => {
  const [activeTab, setActiveTab] = useState('challenges');
  const [intuitions, setIntuitions] = useState([]);

  const loadTabData = async (tab) => {
    setActiveTab(tab);
    
    let endpoint;
    switch (tab) {
      case 'challenges':
        endpoint = '/intuitions/challenges';
        break;
      case 'submitted':
        endpoint = '/intuitions/submitted';
        break;
      case 'hosted':
        endpoint = '/intuitions/hosted';
        break;
    }

    const result = await api.request(endpoint);
    if (result.success) {
      setIntuitions(result.data);
    }
  };

  return (
    <View>
      {/* Tab Navigation */}
      <View style={styles.tabs}>
        <TouchableOpacity onPress={() => loadTabData('challenges')}>
          <Text>Challenges</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => loadTabData('submitted')}>
          <Text>Submitted</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => loadTabData('hosted')}>
          <Text>Hosted</Text>
        </TouchableOpacity>
      </View>

      {/* Intuitions List */}
      <FlatList
        data={intuitions}
        renderItem={({ item }) => <IntuitionCard intuition={item} />}
        keyExtractor={item => item.id}
      />
    </View>
  );
};
```

## 🔧 **Testing Authentication**

### **Test User Credentials**
```javascript
// Register a test user
const testUser = {
  username: 'testuser',
  email: 'test@example.com',
  password: 'TestPass123',
  firstName: 'Test',
  lastName: 'User'
};

// Login
const loginResponse = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    identifier: 'testuser',
    password: 'TestPass123'
  })
});

const { token } = await loginResponse.json();

// Use token for authenticated requests
const challengesResponse = await fetch('/api/intuitions/challenges', {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

## 🚀 **Next Steps**

1. **Integrate with your frontend** using the provided examples
2. **Set up Cloudinary credentials** for image uploads
3. **Test the complete flow** with your UI
4. **Deploy to production** when ready

## 🔗 **Useful Links**

- **Swagger Documentation**: `http://localhost:3000/api-docs`
- **Health Check**: `http://localhost:3000/health`
- **API Base**: `http://localhost:3000/api`

---

**🎉 Your backend is now fully authenticated and ready for production use!** 