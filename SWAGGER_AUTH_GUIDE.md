# 🔐 Swagger UI Authentication Guide

## ✅ **Authentication Added to Swagger!**

Your Swagger documentation now includes full authentication support. You can test all protected endpoints directly from the Swagger UI.

## 🌐 **Access Swagger UI**

Visit: **`http://localhost:3000/api-docs`**

## 🔑 **How to Use Authentication in Swagger**

### **Step 1: Get Authentication Token**

1. **Register a new user** (if you don't have one):
   - Go to the **Authentication** section in Swagger
   - Find the **`POST /api/auth/register`** endpoint
   - Click **"Try it out"**
   - Enter your user details:
   ```json
   {
     "username": "swaggeruser",
     "email": "swagger@example.com",
     "password": "TestPass123",
     "firstName": "Swagger",
     "lastName": "User"
   }
   ```
   - Click **"Execute"**
   - Copy the `token` from the response

2. **Or Login with existing user**:
   - Go to **`POST /api/auth/login`** endpoint
   - Click **"Try it out"**
   - Enter credentials:
   ```json
   {
     "identifier": "authuser",
     "password": "TestPass123"
   }
   ```
   - Click **"Execute"**
   - Copy the `token` from the response

### **Step 2: Authorize Swagger UI**

1. **Click the "Authorize" button** (🔒) at the top of the Swagger UI
2. **Enter your token** in the format: `Bearer YOUR_TOKEN_HERE`
   - Example: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
3. **Click "Authorize"**
4. **Click "Close"**

### **Step 3: Test Protected Endpoints**

Now you can test all protected endpoints! The token will be automatically included in all requests.

## 🎯 **Testing Your UI Flow**

### **1. Test Challenges Tab**
- **Endpoint**: `GET /api/intuitions/challenges`
- **Description**: Get all active challenges
- **Status**: ✅ Protected (requires authentication)

### **2. Test Submitted Tab**
- **Endpoint**: `GET /api/intuitions/submitted`
- **Description**: Get intuitions you've responded to
- **Status**: ✅ Protected (requires authentication)

### **3. Test Hosted Tab**
- **Endpoint**: `GET /api/intuitions/hosted`
- **Description**: Get your own created intuitions
- **Status**: ✅ Protected (requires authentication)

### **4. Test Create Intuition**
- **Endpoint**: `POST /api/intuitions`
- **Description**: Create a new intuition with image
- **Status**: ✅ Protected (requires authentication)
- **Note**: Use form-data for file upload

### **5. Test Submit Response**
- **Endpoint**: `POST /api/intuitions/{id}/responses`
- **Description**: Submit response to an intuition
- **Status**: ✅ Protected (requires authentication)

## 📋 **Available Authentication Endpoints**

### **Public Endpoints (No Auth Required)**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/forgot-password` - Request password reset
- `PUT /api/auth/reset-password/{resetToken}` - Reset password

### **Protected Endpoints (Auth Required)**
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/update-profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout user

### **All Intuition Endpoints (Auth Required)**
- `POST /api/intuitions` - Create intuition
- `GET /api/intuitions/challenges` - All challenges
- `GET /api/intuitions/submitted` - User's responses
- `GET /api/intuitions/hosted` - User's created
- `GET /api/intuitions/my` - User's intuitions
- `GET /api/intuitions/{id}` - Get specific intuition
- `POST /api/intuitions/{id}/responses` - Submit response
- `DELETE /api/intuitions/{id}` - Delete intuition
- `GET /api/intuitions/stats` - User statistics

## 🔧 **Swagger Features**

### **Interactive Testing**
- ✅ **Try it out** - Test endpoints directly
- ✅ **Request/Response examples** - See expected data formats
- ✅ **Authentication** - Bearer token support
- ✅ **File uploads** - Support for image uploads
- ✅ **Validation** - Automatic request validation

### **Documentation**
- ✅ **Complete API reference** - All endpoints documented
- ✅ **Request/Response schemas** - Detailed data models
- ✅ **Error responses** - All possible error scenarios
- ✅ **Authentication flows** - Login/register examples

## 🎨 **Swagger UI Features**

### **Authentication Button**
- **Location**: Top-right corner of Swagger UI
- **Icon**: 🔒 (lock icon)
- **Function**: Set Bearer token for all requests

### **Endpoint Organization**
- **Authentication** - All auth-related endpoints
- **Intuitions** - All intuition-related endpoints
- **Users** - User management endpoints

### **Request/Response Examples**
- **Green responses** - Success (200, 201)
- **Red responses** - Errors (400, 401, 404, 500)
- **Request validation** - Automatic field validation

## 🚀 **Quick Test Workflow**

### **1. Register/Login**
```bash
# Register
POST /api/auth/register
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "TestPass123",
  "firstName": "Test",
  "lastName": "User"
}

# Login
POST /api/auth/login
{
  "identifier": "testuser",
  "password": "TestPass123"
}
```

### **2. Authorize**
- Copy token from login response
- Click "Authorize" button
- Enter: `Bearer YOUR_TOKEN`
- Click "Authorize"

### **3. Test Endpoints**
- Try `GET /api/intuitions/challenges`
- Try `GET /api/auth/me`
- Try creating an intuition with `POST /api/intuitions`

## 🔍 **Troubleshooting**

### **Common Issues**

1. **401 Unauthorized**
   - Token not set or expired
   - Click "Authorize" and set token again

2. **400 Bad Request**
   - Check request body format
   - Ensure all required fields are provided

3. **404 Not Found**
   - Check endpoint URL
   - Verify resource ID exists

4. **500 Internal Server Error**
   - Check server logs
   - Verify database connection

### **Token Management**
- **Token expiration**: JWT tokens expire after 7 days
- **Token refresh**: Re-login to get new token
- **Token format**: Must include "Bearer " prefix

## 📱 **Frontend Integration Testing**

### **Test Complete Flow**
1. **Register user** via Swagger
2. **Login** and get token
3. **Test all intuition endpoints** with token
4. **Verify responses** match your frontend expectations

### **API Response Format**
All endpoints return consistent JSON format:
```json
{
  "success": true,
  "data": { ... },
  "message": "Success message",
  "pagination": { ... } // For list endpoints
}
```

## 🎯 **Next Steps**

1. **Test all endpoints** in Swagger UI
2. **Verify authentication** works correctly
3. **Test your frontend** with the same endpoints
4. **Set up Cloudinary** for image uploads
5. **Deploy to production** when ready

---

**🎉 Your Swagger documentation is now fully authenticated and ready for testing!**

**Visit `http://localhost:3000/api-docs` to start testing your authenticated APIs!** 