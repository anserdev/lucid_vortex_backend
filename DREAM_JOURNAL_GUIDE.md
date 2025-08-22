# Dream Journal Module Guide

## Overview

The Dream Journal module allows users to log and manage their dreams with comprehensive features including conditional fields for lucid dreams, image uploads, and privacy settings.

## API Endpoints

### 1. Create Dream
**POST** `/api/dreams`

Creates a new dream entry with optional image upload and conditional lucid dream fields.

**Request Body (multipart/form-data):**
```json
{
  "description": "I was flying over a beautiful city at sunset",
  "emotions": ["happy", "lucid+"],
  "dreamSigns": ["flying", "city", "sunset"],
  "isLucidDream": true,
  "lucidMethod": "wild",
  "lucidEvents": ["happy", "lucid+"],
  "isPublic": false,
  "dreamDate": "2024-01-15T00:00:00.000Z",
  "image": "[file upload]"
}
```

**Conditional Fields:**
- If `isLucidDream: true`, then `lucidMethod` is **required**
- If `isLucidDream: true`, then `lucidEvents` can be included
- If `isLucidDream: false`, lucid dream fields are ignored

**Response:**
```json
{
  "success": true,
  "message": "Dream logged successfully",
  "data": {
    "_id": "dream_id",
    "user": {
      "_id": "user_id",
      "username": "dreamer123",
      "firstName": "John",
      "lastName": "Doe",
      "avatar": "avatar_url"
    },
    "description": "I was flying over a beautiful city at sunset",
    "image": "https://res.cloudinary.com/...",
    "emotions": ["happy", "lucid+"],
    "dreamSigns": ["flying", "city", "sunset"],
    "isLucidDream": true,
    "lucidMethod": "wild",
    "lucidEvents": ["happy", "lucid+"],
    "isPublic": false,
    "dreamDate": "2024-01-15T00:00:00.000Z",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### 2. Get My Dreams
**GET** `/api/dreams/my-dreams?page=1&limit=10`

Retrieves the authenticated user's own dreams with pagination.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "dream_id",
      "user": {
        "_id": "user_id",
        "username": "dreamer123",
        "firstName": "John",
        "lastName": "Doe",
        "avatar": "avatar_url"
      },
      "description": "Dream description",
      "image": "image_url",
      "emotions": ["calm", "happy"],
      "dreamSigns": ["water", "animals"],
      "isLucidDream": false,
      "isPublic": false,
      "dreamDate": "2024-01-15T00:00:00.000Z",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 50,
    "itemsPerPage": 10,
    "hasNextPage": true,
    "hasPrevPage": false,
    "nextPage": 2,
    "prevPage": null
  }
}
```

### 3. Get Public Dreams
**GET** `/api/dreams/public?page=1&limit=10`

Retrieves public dreams from the community (dreams where `isPublic: true`).

**Response:** Same structure as "Get My Dreams" but only includes public dreams from all users.

### 4. Get Single Dream
**GET** `/api/dreams/:id`

Retrieves a specific dream. If the user is the owner, all fields are included. If it's a public dream, only basic fields are shown.

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "dream_id",
    "user": {
      "_id": "user_id",
      "username": "dreamer123",
      "firstName": "John",
      "lastName": "Doe",
      "avatar": "avatar_url"
    },
    "description": "Dream description",
    "image": "image_url",
    "emotions": ["calm", "happy"],
    "dreamSigns": ["water", "animals"],
    "isLucidDream": true,
    "lucidMethod": "wild",
    "lucidEvents": ["happy", "lucid+"],
    "isPublic": false,
    "dreamDate": "2024-01-15T00:00:00.000Z",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "isOwner": true
}
```

### 5. Update Dream
**PUT** `/api/dreams/:id`

Updates an existing dream. Only the dream owner can update it.

**Request Body:** Same as Create Dream (multipart/form-data)

**Response:** Same as Create Dream

### 6. Delete Dream
**DELETE** `/api/dreams/:id`

Deletes a dream. Only the dream owner can delete it.

**Response:**
```json
{
  "success": true,
  "message": "Dream deleted successfully"
}
```

### 7. Get Dream Statistics
**GET** `/api/dreams/stats`

Retrieves statistics about the user's dreams.

**Response:**
```json
{
  "success": true,
  "data": {
    "totalDreams": 25,
    "lucidDreams": 8,
    "publicDreams": 5,
    "dreamsThisMonth": 12,
    "lucidDreamsThisMonth": 4,
    "lucidDreamPercentage": 32
  }
}
```

## Field Descriptions

### Required Fields
- **description**: The dream description (string)
- **emotions**: Array of emotions from: `["calm", "scary", "happy", "lucid+", "confused"]`

### Optional Fields
- **image**: Image file upload (optional)
- **dreamSigns**: Array of hashtags/theme tags (e.g., `["flying", "water", "animals"]`)
- **isLucidDream**: Boolean indicating if it was a lucid dream
- **isPublic**: Boolean indicating if the dream should be visible to the community
- **dreamDate**: Date when the dream occurred (defaults to current date)

### Conditional Fields (Lucid Dreams)
When `isLucidDream: true`, these fields become available:

- **lucidMethod**: Required field with options: `["wild", "mild", "happy", "lucid"]`
- **lucidEvents**: Array of events from: `["calm", "scary", "happy", "lucid+", "confused"]`

## UI Integration Examples

### Creating a Regular Dream
```javascript
const formData = new FormData();
formData.append('description', 'I was walking in a forest');
formData.append('emotions', JSON.stringify(['calm', 'happy']));
formData.append('dreamSigns', JSON.stringify(['forest', 'nature']));
formData.append('isLucidDream', 'false');
formData.append('isPublic', 'false');

fetch('/api/dreams', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});
```

### Creating a Lucid Dream
```javascript
const formData = new FormData();
formData.append('description', 'I realized I was dreaming and could fly');
formData.append('emotions', JSON.stringify(['happy', 'lucid+']));
formData.append('dreamSigns', JSON.stringify(['flying', 'awareness']));
formData.append('isLucidDream', 'true');
formData.append('lucidMethod', 'wild');
formData.append('lucidEvents', JSON.stringify(['happy', 'lucid+']));
formData.append('isPublic', 'true');

fetch('/api/dreams', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});
```

### Handling Conditional UI
```javascript
// Show/hide lucid dream fields based on toggle
const isLucidDream = document.getElementById('lucidToggle').checked;

if (isLucidDream) {
  document.getElementById('lucidMethodSection').style.display = 'block';
  document.getElementById('lucidEventsSection').style.display = 'block';
} else {
  document.getElementById('lucidMethodSection').style.display = 'none';
  document.getElementById('lucidEventsSection').style.display = 'none';
}
```

## Error Handling

### Validation Errors
- **400**: Missing required fields (`description`, `emotions`)
- **400**: Invalid lucid dream data (missing `lucidMethod` when `isLucidDream: true`)
- **400**: Invalid emotion values
- **400**: Invalid lucid method values

### Authorization Errors
- **401**: Missing or invalid authentication token
- **403**: Trying to update/delete someone else's dream

### Not Found Errors
- **404**: Dream not found
- **404**: Trying to access a private dream that's not yours

## Image Upload

Images are automatically uploaded to Cloudinary and optimized. The API returns:
- Main URL for display
- Multiple sizes for responsive design
- Automatic cleanup when dreams are deleted

## Privacy Features

- **Private Dreams**: Only visible to the creator
- **Public Dreams**: Visible to all authenticated users in the community
- **Owner vs Viewer**: Different data is shown based on ownership

## Statistics Tracking

The stats endpoint provides:
- Total dreams logged
- Lucid dream count and percentage
- Public vs private dream counts
- Monthly tracking
- Lucid dream success rate

This comprehensive dream journal system supports both simple dream logging and advanced lucid dream tracking with full privacy controls and community features. 