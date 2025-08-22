# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment
```bash
# Copy environment file (already done)
cp config/env.example .env

# Edit .env if needed (MongoDB connection, etc.)
```

### 3. Start MongoDB
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (cloud) - update MONGODB_URI in .env
```

### 4. Set Up Database & Create Users
```bash
npm run setup
```

This will create:
- **Admin User**: admin@lucid.com / Admin123!
- **Test User**: test@lucid.com / Test123!

### 5. Start the Server
```bash
npm run dev
```

Server will start on: http://localhost:3000

## 🧪 Test the API

### Health Check
```bash
curl http://localhost:3000/health
```

### Register a New User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newuser",
    "email": "newtester@gmail.com",
    "password": "Password123",
    "firstName": "New",
    "lastName": "User"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "identifier": "admin@lucid.com",
    "password": "Admin123!"
  }'
```

### Access Protected Route
```bash
# Use the token from login response
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 📋 Available Endpoints

- `GET /health` - Health check
- `GET /api` - API information
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)
- `GET /api/users` - Get all users (admin only)

## 🔧 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check MONGODB_URI in .env file
- For local MongoDB: `mongod`
- For MongoDB Atlas: Use connection string

### Port Already in Use
- Change PORT in .env file
- Or kill process using port 3000

### Module Not Found Errors
- Run `npm install` again
- Check Node.js version (v14+ required)

## 📚 Next Steps

1. Read the full [README.md](README.md) for detailed documentation
2. Explore the code structure
3. Add your own features and endpoints
4. Set up testing with `npm test`
5. Deploy to production

## 🆘 Need Help?

- Check the [README.md](README.md) for comprehensive documentation
- Review the code comments for implementation details
- Test endpoints using the examples above 