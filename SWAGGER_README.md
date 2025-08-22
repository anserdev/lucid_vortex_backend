# Swagger API Documentation

## 📚 **Interactive API Documentation**

Your Lucid Backend API now includes comprehensive Swagger/OpenAPI documentation!

### 🌐 **Access the Documentation**

**Local Development:**
```
http://localhost:3000/api-docs
```

**Production:**
```
https://your-domain.com/api-docs
```

### 📋 **What's Documented**

#### **🔐 Authentication Endpoints**
- User registration
- User login/logout
- Password reset
- Profile management

#### **🎯 Intuition Portal Endpoints**
- Create intuition with image upload
- Get user's intuitions
- Get active intuitions for responding
- Add responses to intuitions
- Get intuition statistics
- Delete intuitions

#### **👥 User Management Endpoints**
- Get all users (admin)
- Create/update/delete users
- User statistics

#### **🔧 General Endpoints**
- API information
- Health check
- Feature list

### 🎨 **Features**

✅ **Interactive Testing** - Test endpoints directly from the browser  
✅ **Request/Response Examples** - See exact data formats  
✅ **Schema Definitions** - Complete data models  
✅ **Error Responses** - All possible error scenarios  
✅ **File Upload Support** - Test image uploads  
✅ **Pagination Support** - Handle large datasets  
✅ **Authentication Ready** - JWT token support  

### 📱 **How to Use**

#### **1. Browse Documentation**
1. Open `http://localhost:3000/api-docs` in your browser
2. Explore the different endpoint categories
3. Click on any endpoint to see details

#### **2. Test Endpoints**
1. Click "Try it out" on any endpoint
2. Fill in the required parameters
3. Click "Execute" to test the API
4. View the response and status code

#### **3. Upload Files**
1. For file upload endpoints, use the file picker
2. Select an image file (JPG, PNG, etc.)
3. Fill in other form fields
4. Execute the request

#### **4. View Schemas**
1. Scroll down to see "Schemas" section
2. Click on any schema to see the data structure
3. Understand the required and optional fields

### 🔧 **API Testing Examples**

#### **Create Intuition**
```bash
# Using curl
curl -X POST http://localhost:3000/api/intuitions \
  -F "image=@test-image.jpg" \
  -F "description=This image shows deep spiritual meaning" \
  -F "question=What does this reveal about my journey?" \
  -F "aiAssistance=true"
```

#### **Get Active Intuitions**
```bash
# Using curl
curl -X GET "http://localhost:3000/api/intuitions/active?page=1&limit=10"
```

#### **Add Response**
```bash
# Using curl
curl -X POST http://localhost:3000/api/intuitions/INTUITION_ID/responses \
  -H "Content-Type: application/json" \
  -d '{"response": "This image reveals deep insights about your spiritual path."}'
```

### 📊 **Schema Examples**

#### **Intuition Object**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "user": "507f1f77bcf86cd799439011",
  "image": "intuition-1234567890.jpg",
  "description": "This image shows a beautiful sunset over mountains",
  "question": "What does this reveal about my spiritual journey?",
  "aiAssistance": true,
  "responseCount": 5,
  "maxResponses": 20,
  "expiresAt": "2025-08-06T13:45:49.600Z",
  "isActive": true,
  "isExpired": false,
  "remainingResponses": 15,
  "daysRemaining": 6,
  "createdAt": "2025-07-30T13:45:49.600Z",
  "updatedAt": "2025-07-30T13:45:49.600Z"
}
```

#### **Response Object**
```json
{
  "user": "507f1f77bcf86cd799439012",
  "response": "This image suggests you are on a path of spiritual awakening.",
  "createdAt": "2025-07-30T14:30:00.000Z"
}
```

### 🎯 **Key Features for Your App**

#### **Image Upload**
- Supports JPG, PNG, GIF formats
- Maximum file size: 5MB
- Automatic filename generation
- File validation

#### **Privacy Control**
- Private questions only visible to creator
- Public responses for community interaction
- User anonymity options

#### **Expiration System**
- 7-day automatic expiration
- 20 response limit
- Real-time status updates

#### **AI Integration**
- Boolean flag for AI assistance
- Ready for AI service integration
- Extensible for future features

### 🔍 **Error Handling**

The documentation includes all possible error responses:

- **400 Bad Request** - Validation errors
- **401 Unauthorized** - Authentication required
- **403 Forbidden** - Insufficient permissions
- **404 Not Found** - Resource not found
- **500 Internal Server Error** - Server errors

### 🚀 **Development Workflow**

1. **Design** - Use Swagger to plan your API
2. **Develop** - Implement endpoints based on documentation
3. **Test** - Use Swagger UI to test endpoints
4. **Document** - Keep documentation updated
5. **Share** - Share documentation with frontend team

### 📝 **Adding New Endpoints**

To add documentation for new endpoints:

1. **Add JSDoc comments** to your route files:
```javascript
/**
 * @swagger
 * /api/new-endpoint:
 *   post:
 *     summary: Create new resource
 *     description: Detailed description
 *     tags: [Category]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/NewSchema'
 *     responses:
 *       201:
 *         description: Created successfully
 */
```

2. **Define schemas** in `config/swagger.js`
3. **Restart server** to see changes

### 🌟 **Benefits**

- **Developer Experience** - Easy API exploration
- **Team Collaboration** - Clear API contracts
- **Testing** - Built-in testing interface
- **Documentation** - Always up-to-date
- **Integration** - Frontend teams can understand APIs easily

Your Swagger documentation is now live and ready to use! 🎉

Visit `http://localhost:3000/api-docs` to explore your complete API documentation. 