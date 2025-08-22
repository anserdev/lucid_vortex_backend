# 📱 Frontend Integration Guide

Complete integration guide for your frontend developer to connect with the deployed Lucid Backend API.

## 🌐 **API Base URL**

```javascript
const API_BASE_URL = 'https://your-domain.com';
```

## 🔐 **Authentication Setup**

### **JWT Token Management**
```javascript
// Store token in localStorage or secure storage
const setToken = (token) => {
  localStorage.setItem('authToken', token);
};

const getToken = () => {
  return localStorage.getItem('authToken');
};

const removeToken = () => {
  localStorage.removeItem('authToken');
};

// Add token to requests
const apiRequest = async (url, options = {}) => {
  const token = getToken();
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    },
  };

  const response = await fetch(`${API_BASE_URL}${url}`, config);
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }
  
  return response.json();
};
```

## 🎯 **Intuition Portal Integration**

### **1. Create Intuition**
```javascript
const createIntuition = async (imageFile, description, question, aiAssistance = false) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('description', description);
  formData.append('question', question);
  formData.append('aiAssistance', aiAssistance.toString());
  
  // Add userId if needed (for no-auth testing)
  formData.append('userId', '507f1f77bcf86cd799439011');

  const response = await fetch(`${API_BASE_URL}/api/intuitions`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to create intuition');
  }

  return response.json();
};

// Usage example
const handleCreateIntuition = async () => {
  try {
    const result = await createIntuition(
      imageFile,
      'This image shows deep spiritual meaning',
      'What does this reveal about my journey?',
      true
    );
    
    console.log('Intuition created:', result.data);
    // Navigate to intuition detail or show success message
  } catch (error) {
    console.error('Error creating intuition:', error);
    // Show error message to user
  }
};
```

### **2. Get User's Intuitions**
```javascript
const getMyIntuitions = async (page = 1, limit = 10) => {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
    userId: '507f1f77bcf86cd799439011' // For no-auth testing
  });

  const response = await apiRequest(`/api/intuitions/my?${params}`);
  return response;
};

// Usage example
const loadMyIntuitions = async () => {
  try {
    const result = await getMyIntuitions(1, 20);
    setIntuitions(result.data);
    setPagination(result.pagination);
  } catch (error) {
    console.error('Error loading intuitions:', error);
  }
};
```

### **3. Get Active Intuitions (for responding)**
```javascript
const getActiveIntuitions = async (page = 1, limit = 10) => {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
    userId: '507f1f77bcf86cd799439011' // Exclude user's own intuitions
  });

  const response = await apiRequest(`/api/intuitions/active?${params}`);
  return response;
};

// Usage example
const loadActiveIntuitions = async () => {
  try {
    const result = await getActiveIntuitions(1, 20);
    setActiveIntuitions(result.data);
  } catch (error) {
    console.error('Error loading active intuitions:', error);
  }
};
```

### **4. Get Single Intuition**
```javascript
const getIntuition = async (intuitionId) => {
  const response = await apiRequest(`/api/intuitions/${intuitionId}`);
  return response;
};

// Usage example
const loadIntuitionDetail = async (intuitionId) => {
  try {
    const result = await getIntuition(intuitionId);
    setIntuition(result.data);
    setIsOwner(result.isOwner);
  } catch (error) {
    console.error('Error loading intuition:', error);
  }
};
```

### **5. Add Response to Intuition**
```javascript
const addResponse = async (intuitionId, responseText) => {
  const response = await apiRequest(`/api/intuitions/${intuitionId}/responses`, {
    method: 'POST',
    body: JSON.stringify({
      response: responseText,
      userId: '507f1f77bcf86cd799439012' // For no-auth testing
    }),
  });
  
  return response;
};

// Usage example
const handleAddResponse = async (intuitionId, responseText) => {
  try {
    const result = await addResponse(intuitionId, responseText);
    console.log('Response added:', result);
    // Refresh intuition data or show success message
  } catch (error) {
    console.error('Error adding response:', error);
  }
};
```

### **6. Get Intuition Statistics**
```javascript
const getIntuitionStats = async () => {
  const params = new URLSearchParams({
    userId: '507f1f77bcf86cd799439011'
  });

  const response = await apiRequest(`/api/intuitions/stats?${params}`);
  return response;
};

// Usage example
const loadStats = async () => {
  try {
    const result = await getIntuitionStats();
    setStats(result.data);
  } catch (error) {
    console.error('Error loading stats:', error);
  }
};
```

### **7. Delete Intuition**
```javascript
const deleteIntuition = async (intuitionId) => {
  const response = await apiRequest(`/api/intuitions/${intuitionId}`, {
    method: 'DELETE',
  });
  
  return response;
};

// Usage example
const handleDeleteIntuition = async (intuitionId) => {
  if (confirm('Are you sure you want to delete this intuition?')) {
    try {
      await deleteIntuition(intuitionId);
      // Remove from list or navigate away
    } catch (error) {
      console.error('Error deleting intuition:', error);
    }
  }
};
```

## 🔐 **Authentication Integration**

### **User Registration**
```javascript
const registerUser = async (userData) => {
  const response = await apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
  
  if (response.data.token) {
    setToken(response.data.token);
  }
  
  return response;
};

// Usage
const handleRegister = async (formData) => {
  try {
    const result = await registerUser({
      username: formData.username,
      email: formData.email,
      password: formData.password,
      firstName: formData.firstName,
      lastName: formData.lastName,
    });
    
    console.log('User registered:', result);
    // Navigate to dashboard or show success
  } catch (error) {
    console.error('Registration error:', error);
  }
};
```

### **User Login**
```javascript
const loginUser = async (credentials) => {
  const response = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
  
  if (response.data.token) {
    setToken(response.data.token);
  }
  
  return response;
};

// Usage
const handleLogin = async (formData) => {
  try {
    const result = await loginUser({
      email: formData.email,
      password: formData.password,
    });
    
    console.log('User logged in:', result);
    // Navigate to dashboard
  } catch (error) {
    console.error('Login error:', error);
  }
};
```

### **User Logout**
```javascript
const logoutUser = async () => {
  try {
    await apiRequest('/api/auth/logout', {
      method: 'POST',
    });
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    removeToken();
    // Navigate to login page
  }
};
```

## 📊 **Data Models**

### **Intuition Object (with Cloudinary)**
```javascript
const intuitionExample = {
  _id: "507f1f77bcf86cd799439011",
  user: "507f1f77bcf86cd799439011",
  image: {
    publicId: "lucid-intuitions/intuition-1234567890-abc123",
    url: "https://res.cloudinary.com/your-cloud-name/image/upload/v1234567890/lucid-intuitions/intuition-1234567890-abc123.jpg",
    thumbnail: "https://res.cloudinary.com/your-cloud-name/image/upload/w_150,h_150,c_fill,q_auto:good,f_auto/v1234567890/lucid-intuitions/intuition-1234567890-abc123.jpg",
    small: "https://res.cloudinary.com/your-cloud-name/image/upload/w_300,h_300,c_fill,q_auto:good,f_auto/v1234567890/lucid-intuitions/intuition-1234567890-abc123.jpg",
    medium: "https://res.cloudinary.com/your-cloud-name/image/upload/w_500,h_500,c_fill,q_auto:good,f_auto/v1234567890/lucid-intuitions/intuition-1234567890-abc123.jpg",
    large: "https://res.cloudinary.com/your-cloud-name/image/upload/w_800,h_800,c_limit,q_auto:good,f_auto/v1234567890/lucid-intuitions/intuition-1234567890-abc123.jpg"
  },
  description: "This image shows a beautiful sunset over mountains",
  question: "What does this reveal about my spiritual journey?",
  aiAssistance: true,
  responseCount: 5,
  maxResponses: 20,
  expiresAt: "2025-08-06T13:45:49.600Z",
  isActive: true,
  isExpired: false,
  remainingResponses: 15,
  daysRemaining: 6,
  createdAt: "2025-07-30T13:45:49.600Z",
  updatedAt: "2025-07-30T13:45:49.600Z",
  responses: [
    {
      user: "507f1f77bcf86cd799439012",
      response: "This image suggests you are on a path of spiritual awakening.",
      createdAt: "2025-07-30T14:30:00.000Z"
    }
  ]
};
```

### **User Object**
```javascript
const userExample = {
  _id: "507f1f77bcf86cd799439011",
  username: "spiritual_seeker",
  email: "tester@gmail.com",
  firstName: "John",
  lastName: "Doe",
  avatar: "avatar-123.jpg",
  role: "user",
  isActive: true,
  isEmailVerified: true,
  createdAt: "2025-07-30T13:45:49.600Z"
};
```

## 🎨 **React/React Native Examples**

### **React Hook for API Calls**
```javascript
import { useState, useEffect } from 'react';

const useApi = (url, options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const result = await apiRequest(url, options);
      setData(result);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [url]);

  return { data, loading, error, refetch: fetchData };
};

// Usage
const MyIntuitionsComponent = () => {
  const { data, loading, error } = useApi('/api/intuitions/my?userId=507f1f77bcf86cd799439011');

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {data?.data?.map(intuition => (
        <div key={intuition._id}>
          <img src={`${API_BASE_URL}/uploads/${intuition.image}`} alt="Intuition" />
          <p>{intuition.description}</p>
        </div>
      ))}
    </div>
  );
};
```

### **File Upload Component**
```javascript
const ImageUpload = ({ onImageSelect }) => {
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }
      
      onImageSelect(file);
    }
  };

  return (
    <input
      type="file"
      accept="image/*"
      onChange={handleFileChange}
      style={{ display: 'none' }}
      id="image-upload"
    />
  );
};
```

### **Cloudinary Image Display Component**
```javascript
const IntuitionImage = ({ intuition, size = 'medium' }) => {
  const getImageUrl = () => {
    switch (size) {
      case 'thumbnail':
        return intuition.image.thumbnail;
      case 'small':
        return intuition.image.small;
      case 'medium':
        return intuition.image.medium;
      case 'large':
        return intuition.image.large;
      default:
        return intuition.image.url;
    }
  };

  return (
    <img 
      src={getImageUrl()} 
      alt="Intuition"
      className={`intuition-image intuition-image-${size}`}
      loading="lazy"
    />
  );
};

// Usage examples
const IntuitionCard = ({ intuition }) => {
  return (
    <div className="intuition-card">
      <IntuitionImage intuition={intuition} size="thumbnail" />
      <h3>{intuition.description}</h3>
    </div>
  );
};

const IntuitionDetail = ({ intuition }) => {
  return (
    <div className="intuition-detail">
      <IntuitionImage intuition={intuition} size="large" />
      <p>{intuition.description}</p>
    </div>
  );
};
```

## 🔧 **Error Handling**

### **Global Error Handler**
```javascript
const handleApiError = (error, context = '') => {
  console.error(`API Error in ${context}:`, error);
  
  if (error.status === 401) {
    // Unauthorized - redirect to login
    removeToken();
    window.location.href = '/login';
  } else if (error.status === 403) {
    // Forbidden - show access denied
    alert('Access denied');
  } else if (error.status === 404) {
    // Not found
    alert('Resource not found');
  } else if (error.status >= 500) {
    // Server error
    alert('Server error. Please try again later.');
  } else {
    // Other errors
    alert(error.message || 'An error occurred');
  }
};

// Enhanced apiRequest with error handling
const apiRequest = async (url, options = {}) => {
  try {
    const token = getToken();
    
    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
    };

    const response = await fetch(`${API_BASE_URL}${url}`, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error = new Error(errorData.message || `HTTP ${response.status}`);
      error.status = response.status;
      error.data = errorData;
      throw error;
    }
    
    return response.json();
  } catch (error) {
    handleApiError(error, url);
    throw error;
  }
};
```

## 📱 **Testing Your Integration**

### **Test API Connection**
```javascript
const testApiConnection = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    const data = await response.json();
    console.log('API Health Check:', data);
    return data.status === 'OK';
  } catch (error) {
    console.error('API Connection Failed:', error);
    return false;
  }
};

// Test on app startup
useEffect(() => {
  testApiConnection().then(isHealthy => {
    if (!isHealthy) {
      alert('Cannot connect to API server');
    }
  });
}, []);
```

### **Test File Upload**
```javascript
const testFileUpload = async () => {
  // Create a test image file
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'red';
  ctx.fillRect(0, 0, 100, 100);
  
  canvas.toBlob(async (blob) => {
    const file = new File([blob], 'test-image.png', { type: 'image/png' });
    
    try {
      const result = await createIntuition(
        file,
        'Test intuition description',
        'Test question?',
        false
      );
      console.log('File upload test successful:', result);
    } catch (error) {
      console.error('File upload test failed:', error);
    }
  });
};
```

## 🚀 **Ready to Integrate!**

Your frontend developer now has everything needed to integrate with the deployed API:

1. ✅ **API Base URL**: `https://your-domain.com`
2. ✅ **Complete endpoint examples**
3. ✅ **Authentication flow**
4. ✅ **File upload handling**
5. ✅ **Error handling**
6. ✅ **React/React Native examples**
7. ✅ **Testing utilities**

**API Documentation**: `https://your-domain.com/api-docs`

**Health Check**: `https://your-domain.com/health`

The backend is production-ready and waiting for frontend integration! 🎉 