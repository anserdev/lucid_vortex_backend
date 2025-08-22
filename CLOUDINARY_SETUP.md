# ☁️ Cloudinary Setup Guide

Complete guide to set up Cloudinary for image uploads in your Lucid Backend API.

## 🎯 **What Cloudinary Provides**

✅ **Automatic Image Optimization** - Compresses and optimizes images  
✅ **Multiple Image Sizes** - Generates thumbnail, small, medium, large versions  
✅ **CDN Delivery** - Fast global image delivery  
✅ **Format Optimization** - Auto-converts to WebP for modern browsers  
✅ **Secure URLs** - HTTPS by default  
✅ **Image Transformations** - Resize, crop, quality optimization  
✅ **Free Tier** - 25GB storage, 25GB bandwidth per month  

## 🚀 **Step 1: Create Cloudinary Account**

1. **Visit Cloudinary**: Go to [cloudinary.com](https://cloudinary.com)
2. **Sign Up**: Create a free account
3. **Verify Email**: Confirm your email address
4. **Access Dashboard**: Log into your Cloudinary dashboard

## 🔑 **Step 2: Get Your Credentials**

In your Cloudinary dashboard, find your credentials:

1. **Cloud Name**: Found in the dashboard URL or account details
2. **API Key**: Available in the "API Keys" section
3. **API Secret**: Available in the "API Keys" section

**Example:**
```
Cloud Name: myapp123
API Key: 123456789012345
API Secret: abcdefghijklmnopqrstuvwxyz
```

## ⚙️ **Step 3: Configure Environment Variables**

Update your `.env` file with Cloudinary credentials:

```env
# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Replace with your actual values:**
```env
CLOUDINARY_CLOUD_NAME=myapp123
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abcdefghijklmnopqrstuvwxyz
```

## 🧪 **Step 4: Test the Setup**

### **Test Image Upload**
```bash
# Test with curl
curl -X POST http://localhost:3000/api/intuitions \
  -F "image=@test-image.jpg" \
  -F "description=Test intuition with Cloudinary" \
  -F "question=What does this test reveal?" \
  -F "aiAssistance=false"
```

### **Expected Response**
```json
{
  "success": true,
  "message": "Intuition created successfully",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "image": {
      "url": "https://res.cloudinary.com/your-cloud-name/image/upload/v1234567890/lucid-intuitions/intuition-1234567890-abc123.jpg",
      "thumbnail": "https://res.cloudinary.com/your-cloud-name/image/upload/w_150,h_150,c_fill,q_auto:good,f_auto/v1234567890/lucid-intuitions/intuition-1234567890-abc123.jpg",
      "small": "https://res.cloudinary.com/your-cloud-name/image/upload/w_300,h_300,c_fill,q_auto:good,f_auto/v1234567890/lucid-intuitions/intuition-1234567890-abc123.jpg",
      "medium": "https://res.cloudinary.com/your-cloud-name/image/upload/w_500,h_500,c_fill,q_auto:good,f_auto/v1234567890/lucid-intuitions/intuition-1234567890-abc123.jpg",
      "large": "https://res.cloudinary.com/your-cloud-name/image/upload/w_800,h_800,c_limit,q_auto:good,f_auto/v1234567890/lucid-intuitions/intuition-1234567890-abc123.jpg"
    },
    "description": "Test intuition with Cloudinary",
    "aiAssistance": false,
    "expiresAt": "2025-08-06T13:45:49.600Z",
    "remainingResponses": 20,
    "daysRemaining": 7
  }
}
```

## 📱 **Frontend Integration**

### **Image Upload Component**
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

### **Create Intuition with Cloudinary**
```javascript
const createIntuition = async (imageFile, description, question, aiAssistance = false) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('description', description);
  formData.append('question', question);
  formData.append('aiAssistance', aiAssistance.toString());
  
  // Add userId for no-auth testing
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

// Usage
const handleCreateIntuition = async () => {
  try {
    const result = await createIntuition(
      imageFile,
      'This image shows deep spiritual meaning',
      'What does this reveal about my journey?',
      true
    );
    
    console.log('Intuition created:', result.data);
    // Use different image sizes as needed
    console.log('Thumbnail URL:', result.data.image.thumbnail);
    console.log('Medium URL:', result.data.image.medium);
    console.log('Large URL:', result.data.image.large);
  } catch (error) {
    console.error('Error creating intuition:', error);
  }
};
```

### **Display Images**
```javascript
const IntuitionCard = ({ intuition }) => {
  return (
    <div className="intuition-card">
      {/* Thumbnail for list view */}
      <img 
        src={intuition.image.thumbnail} 
        alt="Intuition thumbnail"
        className="intuition-thumbnail"
      />
      
      {/* Medium size for detail view */}
      <img 
        src={intuition.image.medium} 
        alt="Intuition detail"
        className="intuition-detail"
      />
      
      {/* Large size for full view */}
      <img 
        src={intuition.image.large} 
        alt="Intuition full"
        className="intuition-full"
      />
    </div>
  );
};
```

## 🎨 **Image Sizes Available**

| Size | Dimensions | Use Case |
|------|------------|----------|
| **Thumbnail** | 150x150 | List views, avatars |
| **Small** | 300x300 | Grid layouts |
| **Medium** | 500x500 | Detail views |
| **Large** | 800x800 | Full-screen views |
| **Original** | Original | High-quality downloads |

## 🔧 **Advanced Configuration**

### **Custom Image Transformations**
```javascript
// In config/cloudinary.js, you can customize transformations
const customTransformations = {
  thumbnail: { 
    width: 150, 
    height: 150, 
    crop: 'fill',
    gravity: 'face', // Focus on faces
    quality: 'auto:good'
  },
  hero: {
    width: 1200,
    height: 600,
    crop: 'fill',
    quality: 'auto:best'
  }
};
```

### **Watermarking**
```javascript
// Add watermarks to images
const watermarkTransform = {
  overlay: 'lucid-logo',
  width: 100,
  height: 50,
  gravity: 'south_east',
  x: 10,
  y: 10
};
```

### **Format Optimization**
```javascript
// Auto-optimize formats
const formatOptimization = {
  fetch_format: 'auto', // WebP for modern browsers
  quality: 'auto:good', // Automatic quality optimization
  flags: 'progressive' // Progressive JPEG
};
```

## 📊 **Cloudinary Dashboard Features**

### **Media Library**
- View all uploaded images
- Organize by folders
- Search and filter
- Download original files

### **Analytics**
- Bandwidth usage
- Storage usage
- Request statistics
- Performance metrics

### **Settings**
- Upload presets
- Security settings
- API access
- Billing information

## 🔒 **Security Best Practices**

### **Upload Restrictions**
```javascript
// File type validation
allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp']

// File size limit
fileSize: 5 * 1024 * 1024 // 5MB

// Folder organization
folder: 'lucid-intuitions'
```

### **URL Security**
- All URLs use HTTPS
- Automatic format optimization
- Quality optimization
- Size restrictions

## 🚨 **Troubleshooting**

### **Common Issues**

**1. Upload Fails**
```bash
# Check environment variables
echo $CLOUDINARY_CLOUD_NAME
echo $CLOUDINARY_API_KEY
echo $CLOUDINARY_API_SECRET
```

**2. Image Not Displaying**
```javascript
// Check if URL is accessible
fetch(imageUrl)
  .then(response => {
    if (!response.ok) {
      console.error('Image not found:', imageUrl);
    }
  });
```

**3. Large File Upload**
```javascript
// Increase timeout for large files
const response = await fetch(url, {
  method: 'POST',
  body: formData,
  timeout: 30000 // 30 seconds
});
```

### **Debug Mode**
```javascript
// Enable Cloudinary debug logging
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  debug: true // Enable debug mode
});
```

## 💰 **Pricing & Limits**

### **Free Tier**
- **Storage**: 25GB
- **Bandwidth**: 25GB/month
- **Transformations**: 25,000/month
- **Uploads**: 25,000/month

### **Paid Plans**
- **Advanced**: $89/month
- **Custom**: Contact sales

## 🎉 **Benefits for Your App**

✅ **Performance**: Faster image loading with CDN  
✅ **Optimization**: Automatic compression and format optimization  
✅ **Scalability**: Handles traffic spikes automatically  
✅ **Cost**: Free tier covers most small-medium apps  
✅ **Reliability**: 99.9% uptime SLA  
✅ **Security**: HTTPS, secure URLs, access control  

Your images are now optimized, fast, and ready for production! 🚀 