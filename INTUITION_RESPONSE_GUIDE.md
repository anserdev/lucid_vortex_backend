# 🎯 Intuition Response Flow Guide

## ✅ **API Already Implemented!**

The API for submitting intuition responses (as shown in your screenshot) is **already fully implemented** and ready to use!

## 📱 **Your Screenshot Flow**

The "Intuition challenge" screen you showed is for users to **submit their intuition responses** to an image. This is handled by the existing API:

### **API Endpoint**
```http
POST /api/intuitions/:id/responses
```

### **Request Format**
```json
{
  "response": "I sense a burning sensation, a feeling of loss, like something precious has been taken away."
}
```

### **Authentication**
- **Required**: Bearer token
- **Headers**: `Authorization: Bearer YOUR_TOKEN`

## 🔄 **Complete User Flow**

### **1. User Sees Intuition Challenge**
- User navigates to an intuition (from Challenges tab)
- Sees the image and prompt: "Breathe in. What do you feel from this image?"
- User types their intuition in the text area

### **2. User Submits Response**
```javascript
const submitIntuitionResponse = async (intuitionId, responseText) => {
  try {
    const response = await fetch(`/api/intuitions/${intuitionId}/responses`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        response: responseText
      })
    });

    const data = await response.json();
    if (data.success) {
      // Show success message
      alert('Intuition submitted successfully!');
      // Navigate back or to next intuition
    }
  } catch (error) {
    console.error('Error submitting intuition:', error);
    alert('Failed to submit intuition');
  }
};
```

### **3. API Response**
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

## 🎯 **Frontend Implementation**

### **React Native Example**
```javascript
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, Alert } from 'react-native';

const IntuitionChallengeScreen = ({ route, navigation }) => {
  const { intuition } = route.params;
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!response.trim()) {
      Alert.alert('Error', 'Please describe your intuition');
      return;
    }

    setLoading(true);
    try {
      const apiResponse = await fetch(`/api/intuitions/${intuition._id}/responses`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ response: response.trim() })
      });

      const data = await apiResponse.json();
      
      if (data.success) {
        Alert.alert('Success', 'Intuition submitted successfully!');
        navigation.goBack();
      } else {
        Alert.alert('Error', data.message || 'Failed to submit intuition');
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Intuition challenge</Text>
        <TouchableOpacity>
          <Text style={styles.notificationButton}>🔔</Text>
        </TouchableOpacity>
      </View>

      {/* Image */}
      <View style={styles.imageContainer}>
        <Image 
          source={{ uri: intuition.image.medium }} 
          style={styles.image}
        />
        <View style={styles.eyeIcon}>
          <Text>👁️</Text>
        </View>
      </View>

      {/* Prompt */}
      <Text style={styles.prompt}>
        Breathe in. What do you feel from this image?
      </Text>

      {/* Input */}
      <TextInput
        style={styles.input}
        placeholder="Describe your intuition..."
        placeholderTextColor="#666"
        value={response}
        onChangeText={setResponse}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      {/* Submit Button */}
      <TouchableOpacity 
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.submitButtonText}>
          {loading ? 'Submitting...' : 'Submit Intuition'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    padding: 20
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  backButton: {
    fontSize: 24,
    color: '#fff'
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff'
  },
  notificationButton: {
    fontSize: 20
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 20
  },
  image: {
    width: '100%',
    height: 300,
    borderRadius: 10,
    backgroundColor: '#333'
  },
  eyeIcon: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center'
  },
  prompt: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 15,
    textAlign: 'center'
  },
  input: {
    backgroundColor: '#2d2d44',
    borderRadius: 10,
    padding: 15,
    color: '#fff',
    fontSize: 16,
    minHeight: 120,
    marginBottom: 20
  },
  submitButton: {
    backgroundColor: '#8b5cf6',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center'
  },
  submitButtonDisabled: {
    opacity: 0.6
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  }
};

export default IntuitionChallengeScreen;
```

## 🔧 **API Testing**

### **Test with curl**
```bash
# Submit intuition response
curl -X POST http://localhost:3000/api/intuitions/INTUITION_ID/responses \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "response": "I sense a burning sensation, a feeling of loss, like something precious has been taken away."
  }'
```

### **Test in Swagger UI**
1. Go to `http://localhost:3000/api-docs`
2. Find `POST /api/intuitions/{id}/responses`
3. Click "Try it out"
4. Enter intuition ID and response text
5. Click "Execute"

## 🎯 **Business Rules**

### **Validation Rules**
- ✅ Response text is required
- ✅ User cannot respond to their own intuition
- ✅ User can only respond once per intuition
- ✅ Intuition must not be expired
- ✅ Intuition must not have reached max responses

### **Response Limits**
- **Max Responses**: 20 per intuition
- **Time Limit**: 7 days from creation
- **User Limit**: 1 response per user per intuition

## 📊 **Response Tracking**

### **Database Updates**
When a user submits a response:
1. **Response count** increases
2. **User ID** added to `respondedBy` array
3. **Status** may change from "in progress" to "to be reviewed"
4. **Expiration** checked and updated if needed

### **Status Changes**
- **Before 1 response**: Status remains "in progress"
- **After 1 response**: Status changes to "to be reviewed"
- **After 7 days**: Status changes to "to be reviewed"

## 🔗 **Navigation Flow**

### **From Challenges Tab**
1. User sees intuition in challenges list
2. User clicks on intuition card
3. Navigate to `IntuitionChallengeScreen`
4. User submits response
5. Navigate back to challenges list

### **From Submitted Tab**
1. User sees their submitted responses
2. User can view the original intuition
3. Cannot submit another response (already responded)

## 🎨 **UI States**

### **Loading State**
- Submit button shows "Submitting..."
- Button is disabled
- Input is disabled

### **Success State**
- Show success message
- Navigate back to previous screen
- Update response count in list

### **Error States**
- **Empty response**: "Please describe your intuition"
- **Already responded**: "You have already responded to this intuition"
- **Own intuition**: "You cannot respond to your own intuition"
- **Expired**: "This intuition has expired"
- **Network error**: "Network error. Please try again."

## 🚀 **Next Steps**

1. **Test the API** in Swagger UI
2. **Implement the frontend** using the provided code
3. **Add navigation** from challenges list to response screen
4. **Test the complete flow** from challenge to submission
5. **Add error handling** and loading states

## 🔗 **Related APIs**

- **Get Intuition Details**: `GET /api/intuitions/:id`
- **Get Challenges**: `GET /api/intuitions/challenges`
- **Get Submitted**: `GET /api/intuitions/submitted`
- **Submit Review**: `POST /api/intuitions/:id/review` (for creators)

---

**🎉 The intuition response API is fully implemented and ready for your frontend integration!**

**Your screenshot flow is completely supported by the existing backend!** 