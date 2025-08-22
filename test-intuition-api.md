# Intuition API Test Guide

## 🎯 **Intuition Portal API Endpoints**

Based on your UI screenshot, here are the complete API endpoints for the Intuition module:

### **1. Create Intuition (POST /api/intuitions)**
```bash
curl -X POST http://localhost:3000/api/intuitions \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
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
curl -X GET "http://localhost:3000/api/intuitions/my?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### **3. Get Active Intuitions (GET /api/intuitions/active)**
```bash
curl -X GET "http://localhost:3000/api/intuitions/active?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### **4. Get Single Intuition (GET /api/intuitions/:id)**
```bash
curl -X GET http://localhost:3000/api/intuitions/INTUITION_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### **5. Add Response to Intuition (POST /api/intuitions/:id/responses)**
```bash
curl -X POST http://localhost:3000/api/intuitions/INTUITION_ID/responses \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "response": "This image suggests you are on a path of spiritual awakening and transformation."
  }'
```

### **6. Get Intuition Statistics (GET /api/intuitions/stats)**
```bash
curl -X GET http://localhost:3000/api/intuitions/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### **7. Delete Intuition (DELETE /api/intuitions/:id)**
```bash
curl -X DELETE http://localhost:3000/api/intuitions/INTUITION_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🔑 **Complete Test Flow**

### **Step 1: Login to get JWT Token**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "identifier": "admin@lucid.com",
    "password": "Admin123!"
  }'
```

### **Step 2: Create Intuition (Save the token from Step 1)**
```bash
curl -X POST http://localhost:3000/api/intuitions \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "image=@test-image.jpg" \
  -F "description=Upload a photo and describe its unseen meaning" \
  -F "question=Private Meaning / Question (only you will see)" \
  -F "aiAssistance=true"
```

### **Step 3: View Your Intuitions**
```bash
curl -X GET http://localhost:3000/api/intuitions/my \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### **Step 4: View Active Intuitions (for responding)**
```bash
curl -X GET http://localhost:3000/api/intuitions/active \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 📋 **API Features**

✅ **Image Upload** - Supports image files with validation  
✅ **Private Questions** - Questions are only visible to the creator  
✅ **AI Assistance Toggle** - Boolean flag for AI features  
✅ **7-Day Expiration** - Automatic expiration after 7 days  
✅ **20 Response Limit** - Maximum 20 responses per intuition  
✅ **Response Tracking** - Track who responded and when  
✅ **Pagination** - Support for large datasets  
✅ **User Privacy** - Private questions hidden from others  
✅ **File Management** - Automatic image cleanup on deletion  

## 🎨 **UI Integration Notes**

The API matches your UI perfectly:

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
- Authentication checks
- Authorization (can't respond to own intuition)
- Duplicate response prevention
- Expiration checks

Your Intuition Portal API is now ready to use! 🚀 