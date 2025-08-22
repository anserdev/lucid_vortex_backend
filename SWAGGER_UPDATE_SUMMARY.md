# 🔄 Swagger Documentation Update Summary

## ✅ **Swagger Successfully Updated!**

Your Swagger documentation has been updated with all the latest features including the status system, review functionality, and comprehensive API schemas.

## 🆕 **New Schemas Added**

### **1. ReviewSubmissionResponse**
```json
{
  "success": true,
  "message": "Review submitted successfully",
  "data": {
    "id": "intuition_id",
    "status": "closed",
    "statusText": "closed",
    "reviewSubmittedAt": "2024-01-30T15:30:00.000Z"
  }
}
```

### **2. IntuitionResponse**
```json
{
  "success": true,
  "message": "Response added successfully",
  "data": {
    "responseCount": 5,
    "remainingResponses": 15,
    "isExpired": false
  }
}
```

### **3. IntuitionListResponse**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 50,
    "itemsPerPage": 10
  }
}
```

## 🎯 **Updated Intuition Schema**

The Intuition schema now includes all status-related fields:

```json
{
  "_id": "intuition_id",
  "user": { ... },
  "image": {
    "publicId": "cloudinary_id",
    "url": "original_url",
    "thumbnail": "150x150_url",
    "small": "300x300_url",
    "medium": "500x500_url",
    "large": "800x800_url"
  },
  "description": "What do you see in this image?",
  "responseCount": 5,
  "maxResponses": 20,
  "expiresAt": "2024-02-06T10:00:00.000Z",
  "isExpired": false,
  "status": "in_progress",
  "statusText": "in progress",
  "reviewStatus": "in_progress",
  "reviewSubmittedAt": null,
  "reviewSubmittedBy": null,
  "remainingResponses": 15,
  "daysRemaining": 7,
  "responses": [...],
  "respondedBy": ["user_id_1", "user_id_2"],
  "createdAt": "2024-01-30T10:00:00.000Z",
  "updatedAt": "2024-01-30T10:00:00.000Z"
}
```

## 🔐 **Authentication Integration**

### **Global Security**
- All protected endpoints require Bearer token authentication
- JWT token format with proper error responses
- Comprehensive error handling for unauthorized access

### **Security Scheme**
```json
{
  "bearerAuth": {
    "type": "http",
    "scheme": "bearer",
    "bearerFormat": "JWT",
    "description": "JWT token for authentication"
  }
}
```

## 📋 **Complete API Endpoints**

### **Authentication Endpoints**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password/:resetToken` - Password reset
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/update-profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/logout` - User logout

### **Intuition Endpoints**
- `POST /api/intuitions` - Create new intuition
- `GET /api/intuitions/my` - Get user's created intuitions
- `GET /api/intuitions/challenges` - Get all active challenges
- `GET /api/intuitions/submitted` - Get user's submitted responses
- `GET /api/intuitions/hosted` - Get user's hosted intuitions
- `GET /api/intuitions/stats` - Get intuition statistics
- `GET /api/intuitions/:id` - Get specific intuition details
- `POST /api/intuitions/:id/responses` - Submit intuition response
- `POST /api/intuitions/:id/review` - Submit review (creator only)
- `DELETE /api/intuitions/:id` - Delete intuition (creator only)

## 🎨 **Enhanced Request/Response Examples**

### **Create Intuition Request**
```json
{
  "image": "file_upload",
  "description": "What do you see in this image?",
  "question": "Private question for creator",
  "aiAssistance": "true"
}
```

### **Add Response Request**
```json
{
  "response": "I sense a burning sensation, a feeling of loss, like something precious has been taken away."
}
```

### **Review Submission Request**
```http
POST /api/intuitions/:id/review
Authorization: Bearer YOUR_TOKEN
```

## 🔧 **Testing in Swagger UI**

### **Access Swagger UI**
1. Open browser: `http://localhost:3000/api-docs`
2. Click "Authorize" button
3. Enter your Bearer token: `Bearer YOUR_TOKEN`
4. Test any endpoint

### **Test Flow Example**
1. **Login**: `POST /api/auth/login`
2. **Create Intuition**: `POST /api/intuitions`
3. **Get Challenges**: `GET /api/intuitions/challenges`
4. **Submit Response**: `POST /api/intuitions/:id/responses`
5. **Submit Review**: `POST /api/intuitions/:id/review`

## 📊 **Status System Documentation**

### **Status Values**
- `in_progress` - 7 days not passed AND less than 20 responses
- `to_be_reviewed` - 7 days passed OR 20 responses reached
- `closed` - Review has been submitted

### **Status Display**
- `statusText` provides human-readable format: "in progress", "to be reviewed", "closed"
- Automatic calculation based on time, responses, and review submission

## 🚀 **New Features in Swagger**

### **1. Comprehensive Error Responses**
- 400: Validation errors
- 401: Authentication required
- 403: Authorization denied
- 404: Resource not found
- 500: Server errors

### **2. Detailed Request Bodies**
- File upload specifications
- Validation rules
- Required vs optional fields

### **3. Response Examples**
- Success responses with real data
- Error responses with proper formatting
- Pagination information

### **4. Authentication Integration**
- Global security requirements
- Token-based authentication
- Proper error handling

## 🔗 **Useful Links**

- **Swagger UI**: `http://localhost:3000/api-docs`
- **API Health Check**: `http://localhost:3000/health`
- **Authentication Guide**: `SWAGGER_AUTH_GUIDE.md`
- **Status System Guide**: `STATUS_SYSTEM_GUIDE.md`
- **Intuition Response Guide**: `INTUITION_RESPONSE_GUIDE.md`

## 🎯 **Next Steps**

1. **Test the updated Swagger UI** at `http://localhost:3000/api-docs`
2. **Authorize with your Bearer token**
3. **Test all endpoints** with the new schemas
4. **Verify status system** functionality
5. **Test review submission** flow

---

**🎉 Your Swagger documentation is now fully updated with all the latest features!**

**All endpoints, schemas, and authentication are properly documented and ready for testing!** 