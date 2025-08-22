# Intuition API Test Guide (No Authentication)

## 🎯 **Intuition Portal API Endpoints (No Auth Required)**

Perfect for testing your app without authentication! All endpoints are now public.

### **1. Create Intuition (POST /api/intuitions)**
```bash
curl -X POST http://localhost:3000/api/intuitions \
  -F "image=@/path/to/your/image.jpg" \
  -F "description=This image shows a beautiful sunset over mountains with deep spiritual meaning" \
  -F "question=What does this image reveal about my spiritual journey?" \
  -F "aiAssistance=true"
```

**Response:**
```json
{
  "success": true,
  "message": "Intuition created successfully",
  "data": {
    "id": "intuition_id",
    "image": "image-filename.jpg",
    "description": "This image shows a beautiful sunset over mountains with deep spiritual meaning",
    "aiAssistance": true,
    "expiresAt": "2025-08-06T13:45:49.600Z",
    "remainingResponses": 20,
    "daysRemaining": 7
  }
}
```

### **2. Get User's Intuitions (GET /api/intuitions/my)**
```bash
# Get intuitions for default test user
curl -X GET "http://localhost:3000/api/intuitions/my?page=1&limit=10"

# Or specify a user ID
curl -X GET "http://localhost:3000/api/intuitions/my?userId=507f1f77bcf86cd799439011&page=1&limit=10"
```

### **3. Get Active Intuitions (GET /api/intuitions/active)**
```bash
# Get active intuitions (excluding default test user)
curl -X GET "http://localhost:3000/api/intuitions/active?page=1&limit=10"

# Or specify a user ID to exclude
curl -X GET "http://localhost:3000/api/intuitions/active?userId=507f1f77bcf86cd799439011&page=1&limit=10"
```

### **4. Get Single Intuition (GET /api/intuitions/:id)**
```bash
curl -X GET http://localhost:3000/api/intuitions/INTUITION_ID
```

### **5. Add Response to Intuition (POST /api/intuitions/:id/responses)**
```bash
curl -X POST http://localhost:3000/api/intuitions/INTUITION_ID/responses \
  -H "Content-Type: application/json" \
  -d '{
    "response": "This image suggests you are on a path of spiritual awakening and transformation."
  }'
```

### **6. Get Intuition Statistics (GET /api/intuitions/stats)**
```bash
# Get stats for default test user
curl -X GET http://localhost:3000/api/intuitions/stats

# Or specify a user ID
curl -X GET "http://localhost:3000/api/intuitions/stats?userId=507f1f77bcf86cd799439011"
```

### **7. Delete Intuition (DELETE /api/intuitions/:id)**
```bash
curl -X DELETE http://localhost:3000/api/intuitions/INTUITION_ID
```

## 🔑 **Complete Test Flow (No Auth Required)**

### **Step 1: Create Intuition**
```bash
curl -X POST http://localhost:3000/api/intuitions \
  -F "image=@test-image.jpg" \
  -F "description=Upload a photo and describe its unseen meaning" \
  -F "question=Private Meaning / Question (only you will see)" \
  -F "aiAssistance=true"
```

### **Step 2: View Your Intuitions**
```bash
curl -X GET http://localhost:3000/api/intuitions/my
```

### **Step 3: View Active Intuitions (for responding)**
```bash
curl -X GET http://localhost:3000/api/intuitions/active
```

### **Step 4: Add Response to an Intuition**
```bash
# Use the intuition ID from step 1
curl -X POST http://localhost:3000/api/intuitions/INTUITION_ID/responses \
  -H "Content-Type: application/json" \
  -d '{
    "response": "This image reveals deep spiritual insights about your journey."
  }'
```

## 📱 **Frontend Integration Examples**

### **JavaScript/Fetch Example:**
```javascript
// Create intuition
const formData = new FormData();
formData.append('image', imageFile);
formData.append('description', 'This image shows deep spiritual meaning');
formData.append('question', 'What does this reveal about my journey?');
formData.append('aiAssistance', 'true');

fetch('http://localhost:3000/api/intuitions', {
  method: 'POST',
  body: formData
})
.then(response => response.json())
.then(data => console.log(data));

// Get active intuitions
fetch('http://localhost:3000/api/intuitions/active')
.then(response => response.json())
.then(data => console.log(data));
```

### **React Native Example:**
```javascript
// Create intuition
const createIntuition = async (imageUri, description, question, aiAssistance) => {
  const formData = new FormData();
  formData.append('image', {
    uri: imageUri,
    type: 'image/jpeg',
    name: 'intuition.jpg'
  });
  formData.append('description', description);
  formData.append('question', question);
  formData.append('aiAssistance', aiAssistance.toString());

  try {
    const response = await fetch('http://localhost:3000/api/intuitions', {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error creating intuition:', error);
  }
};
```

## 📋 **API Features (No Auth)**

✅ **No Authentication Required** - Direct access to all endpoints  
✅ **Image Upload** - Supports image files with validation  
✅ **Private Questions** - Questions are only visible to the creator  
✅ **AI Assistance Toggle** - Boolean flag for AI features  
✅ **7-Day Expiration** - Automatic expiration after 7 days  
✅ **20 Response Limit** - Maximum 20 responses per intuition  
✅ **Response Tracking** - Track who responded and when  
✅ **Pagination** - Support for large datasets  
✅ **File Management** - Automatic image cleanup on deletion  

## 🎨 **UI Integration Notes**

The API perfectly matches your Intuition Portal UI:

- **Image Upload**: `image` field in multipart form data
- **Description**: `description` field for the image meaning
- **Private Question**: `question` field (only visible to creator)
- **AI Assistance**: `aiAssistance` boolean toggle
- **Expiration**: Automatic 7-day expiration
- **Response Limit**: 20 responses maximum

## 🔧 **Error Handling**

The API includes comprehensive error handling:
- Image validation (type, size)
- Input validation (length, required fields)
- Duplicate response prevention
- Expiration checks

## ⚠️ **Important Notes**

- **No Authentication**: All endpoints are public for testing
- **Test Users**: Uses default test user IDs for operations
- **Production Ready**: Easy to add authentication back later
- **Privacy**: Private questions are still hidden from non-owners

Your Intuition Portal API is now ready for direct integration with your app! 🚀

## 🧪 **Quick Test**

Try this simple test to verify everything works:

```bash
# Test the API is running
curl http://localhost:3000/api/intuitions/active

# Should return empty array or existing intuitions
``` 