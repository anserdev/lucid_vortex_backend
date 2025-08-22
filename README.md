# Lucid Backend API

A robust Node.js backend API built with Express.js and MongoDB, featuring user authentication, authorization, and comprehensive error handling.

## Features

- 🔐 **JWT Authentication** - Secure token-based authentication
- 👥 **User Management** - Complete CRUD operations for users
- 🛡️ **Role-based Authorization** - Admin, moderator, and user roles
- ✅ **Input Validation** - Comprehensive request validation
- 🔒 **Security Features** - Rate limiting, CORS, Helmet, etc.
- 📁 **File Upload** - Image upload functionality
- 🚨 **Error Handling** - Centralized error handling with custom error classes
- 📊 **Pagination** - Built-in pagination for list endpoints
- 🧪 **Testing Ready** - Jest setup for testing

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **File Upload**: multer
- **Security**: helmet, cors, express-rate-limit

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd lucid_backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   # Copy the example environment file
   cp config/env.example .env
   
   # Edit .env with your configuration
   nano .env
   ```

4. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   
   # Or use MongoDB Atlas (cloud)
   # Update MONGODB_URI in .env
   ```

5. **Run the application**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/lucid_app
MONGODB_URI_PROD=mongodb://localhost:27017/lucid_app_prod

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# File Upload
MAX_FILE_SIZE=15728640
UPLOAD_PATH=./uploads
```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| POST | `/api/auth/logout` | Logout user | Private |
| GET | `/api/auth/me` | Get current user | Private |
| PUT | `/api/auth/update-profile` | Update user profile | Private |
| PUT | `/api/auth/change-password` | Change password | Private |
| POST | `/api/auth/forgot-password` | Request password reset | Public |
| PUT | `/api/auth/reset-password/:token` | Reset password | Public |

### User Management (Admin Only)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/api/users` | Get all users (paginated) | Admin |
| POST | `/api/users` | Create new user | Admin |
| GET | `/api/users/:id` | Get user by ID | Admin |
| PUT | `/api/users/:id` | Update user | Admin |
| DELETE | `/api/users/:id` | Delete user | Admin |
| PUT | `/api/users/:id/activate` | Activate user | Admin |
| PUT | `/api/users/:id/deactivate` | Deactivate user | Admin |
| GET | `/api/users/stats` | Get user statistics | Admin |

### General API

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/api` | API information | Public |
| GET | `/api/protected` | Protected route example | Private |
| GET | `/api/optional` | Optional auth route | Public |
| GET | `/api/features` | List API features | Public |
| GET | `/health` | Health check | Public |

## Usage Examples

### Register a New User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "Password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "identifier": "john@example.com",
    "password": "Password123"
  }'
```

### Access Protected Route

```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get All Users (Admin)

```bash
curl -X GET "http://localhost:3000/api/users?page=1&limit=10" \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"
```

## Project Structure

```
lucid_backend/
├── config/
│   ├── database.js          # Database connection
│   └── env.example          # Environment variables example
├── controllers/
│   ├── authController.js    # Authentication logic
│   └── userController.js    # User management logic
├── middlewares/
│   ├── auth.js              # Authentication middleware
│   ├── errorHandler.js      # Error handling middleware
│   └── validation.js        # Input validation middleware
├── models/
│   └── User.js              # User model
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── users.js             # User management routes
│   └── api.js               # General API routes
├── utils/
│   ├── response.js          # Response utilities
│   └── upload.js            # File upload utilities
├── uploads/                 # File upload directory
├── app.js                   # Main application file
├── package.json             # Dependencies and scripts
└── README.md               # Documentation
```

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for password security
- **Rate Limiting**: Prevents abuse with request limiting
- **CORS Protection**: Configurable cross-origin resource sharing
- **Helmet**: Security headers for Express
- **Input Validation**: Comprehensive request validation
- **Error Handling**: Secure error responses (no sensitive data leakage)

## Error Handling

The API uses a centralized error handling system:

- Custom `AppError` class for operational errors
- Automatic error logging
- Consistent error response format
- Development vs production error details

## Validation

All endpoints use express-validator for input validation:

- User registration validation
- Login validation
- Password change validation
- Profile update validation
- Custom validation rules

## File Upload

The API supports file uploads with:

- Image file validation
- File size limits
- Unique filename generation
- Error handling for upload issues

## Testing

To run tests:

```bash
npm test
```

## Development

### Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests

### Adding New Features

1. Create model in `models/` directory
2. Create controller in `controllers/` directory
3. Create routes in `routes/` directory
4. Add validation in `middlewares/validation.js`
5. Update documentation

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions, please open an issue in the repository. 