# 🎯 UI Integration Guide for Intuition App

## 📱 UI Flow Overview

Based on your UI screens, here's how the backend APIs map to your app's functionality:

### 🏠 **Left Screen - Challenges List**
- **Tab**: "Challenges" (currently selected)
- **API Endpoint**: `GET /api/intuitions/challenges`
- **Purpose**: Shows all active intuitions that users can respond to

### 📝 **Right Screen - Submit Intuition**
- **Action**: "Do Intuition" button → Submit response
- **API Endpoint**: `POST /api/intuitions/:id/responses`
- **Purpose**: Submit user's intuition response to a specific challenge

## 🔗 API Endpoints for Each Tab

### 1. **Challenges Tab** - All Active Intuitions
```http
GET /api/intuitions/challenges?userId={userId}&page=1&limit=10
```

**Response Structure:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "intuition_id",
      "user": {
        "_id": "user_id",
        "username": "username",
        "firstName": "John",
        "lastName": "Doe",
        "avatar": "avatar_url"
      },
      "image": {
        "url": "https://res.cloudinary.com/...",
        "thumbnail": "https://res.cloudinary.com/...",
        "small": "https://res.cloudinary.com/...",
        "medium": "https://res.cloudinary.com/...",
        "large": "https://res.cloudinary.com/..."
      },
      "description": "What do you see in this image?",
      "responseCount": 5,
      "maxResponses": 20,
      "expiresAt": "2024-02-06T10:00:00.000Z",
      "isExpired": false,
      "createdAt": "2024-01-30T10:00:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 1,
    "totalItems": 1,
    "itemsPerPage": 10
  }
}
```

### 2. **Submitted Tab** - User's Responses
```http
GET /api/intuitions/submitted?userId={userId}&page=1&limit=10
```

**Response Structure:** Same as Challenges, but only shows intuitions the user has responded to.

### 3. **Hosted Tab** - User's Own Intuitions
```http
GET /api/intuitions/hosted?userId={userId}&page=1&limit=10
```

**Response Structure:** Same as Challenges, but only shows intuitions created by the user.

## 🎯 **Key Features Implemented**

### ✅ **User Identification System**
- Uses `userId` query parameter for identification
- Default user ID: `507f1f77bcf86cd799439011`
- Tracks which users have responded to which intuitions

### ✅ **Response Tracking**
- `respondedBy` array tracks users who have responded
- Prevents duplicate responses from same user
- Updates `responseCount` automatically

### ✅ **Image Management**
- Cloudinary integration for image storage
- Multiple image sizes (thumbnail, small, medium, large)
- Automatic image optimization

### ✅ **Expiration System**
- Intuitions expire after 7 days
- Maximum 20 responses per intuition
- Automatic status updates

## 📋 **Frontend Integration Examples**

### **React/React Native Example**

```javascript
// 1. Fetch Challenges (Left Screen)
const fetchChallenges = async (userId) => {
  try {
    const response = await fetch(
      `http://localhost:3000/api/intuitions/challenges?userId=${userId}`
    );
    const data = await response.json();
    return data.data; // Array of intuition objects
  } catch (error) {
    console.error('Error fetching challenges:', error);
  }
};

// 2. Submit Response (Right Screen)
const submitIntuitionResponse = async (intuitionId, userId, responseText) => {
  try {
    const response = await fetch(
      `http://localhost:3000/api/intuitions/${intuitionId}/responses`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: userId,
          response: responseText
        })
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error submitting response:', error);
  }
};

// 3. Fetch Tab Data
const fetchTabData = async (tab, userId) => {
  const endpoints = {
    challenges: `/api/intuitions/challenges`,
    submitted: `/api/intuitions/submitted`,
    hosted: `/api/intuitions/hosted`
  };
  
  const endpoint = endpoints[tab];
  if (!endpoint) return [];
  
  try {
    const response = await fetch(
      `http://localhost:3000${endpoint}?userId=${userId}`
    );
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error(`Error fetching ${tab}:`, error);
    return [];
  }
};
```

### **Image Display Component**

```javascript
const IntuitionImage = ({ image, size = 'medium' }) => {
  const getImageUrl = (image, size) => {
    switch (size) {
      case 'thumbnail':
        return image.thumbnail;
      case 'small':
        return image.small;
      case 'medium':
        return image.medium;
      case 'large':
        return image.large;
      default:
        return image.url;
    }
  };

  return (
    <img 
      src={getImageUrl(image, size)}
      alt="Intuition challenge"
      style={{ width: '100%', height: 'auto' }}
    />
  );
};
```

## 🎨 **UI State Management**

### **Tab Switching Logic**
```javascript
const [activeTab, setActiveTab] = useState('challenges');
const [intuitions, setIntuitions] = useState([]);
const [loading, setLoading] = useState(false);

const handleTabChange = async (tab) => {
  setActiveTab(tab);
  setLoading(true);
  
  try {
    const data = await fetchTabData(tab, userId);
    setIntuitions(data);
  } catch (error) {
    console.error('Error loading tab data:', error);
  } finally {
    setLoading(false);
  }
};
```

### **Response Submission Flow**
```javascript
const handleSubmitResponse = async (intuitionId, responseText) => {
  try {
    const result = await submitIntuitionResponse(intuitionId, userId, responseText);
    
    if (result.success) {
      // Update local state
      setIntuitions(prev => 
        prev.map(intuition => 
          intuition._id === intuitionId 
            ? { ...intuition, responseCount: intuition.responseCount + 1 }
            : intuition
        )
      );
      
      // Show success message
      alert('Response submitted successfully!');
    }
  } catch (error) {
    console.error('Error submitting response:', error);
    alert('Failed to submit response. Please try again.');
  }
};
```

## 🔧 **Testing Without Authentication**

### **Current Setup**
- No authentication required
- Uses `userId` query parameter for identification
- Default user ID: `507f1f77bcf86cd799439011`

### **Testing Different Users**
```javascript
// Test with different user IDs
const testUsers = {
  user1: '507f1f77bcf86cd799439011',
  user2: '507f1f77bcf86cd799439012',
  user3: '507f1f77bcf86cd799439013'
};

// Use different users for testing
const userId = testUsers.user1; // Change this to test different scenarios
```

## 📊 **Data Flow Summary**

1. **Challenges Tab**: Shows all active intuitions
2. **User clicks "Do Intuition"**: Opens response screen
3. **User submits response**: Updates `respondedBy` array
4. **Submitted Tab**: Shows intuitions user has responded to
5. **Hosted Tab**: Shows user's own created intuitions

## 🚀 **Next Steps**

1. **Set up Cloudinary credentials** for image uploads
2. **Test with real images** using the upload endpoint
3. **Implement user management** when ready for authentication
4. **Add real-time updates** using WebSockets if needed

## 🔗 **Useful Links**

- **API Documentation**: `http://localhost:3000/api-docs`
- **Health Check**: `http://localhost:3000/health`
- **API Base**: `http://localhost:3000/api`

---

**🎯 Your backend is now fully ready for frontend integration! All the UI flows from your screenshots are implemented and tested.** 