# 🎯 Review System Implementation Guide

## ✅ **Review System Successfully Implemented!**

Your backend now includes a complete review system that handles **bulk review submission** exactly as shown in your "Review Intuitions" screenshot!

## 📱 **Your Screenshot Flow - Now Fully Supported**

The "Review Intuitions" screen you showed is now completely handled by the new APIs:

### **1. Get Responses for Review**
```http
GET /api/intuitions/:id/review-responses
```
- **Purpose**: Load all responses for review (shows "20 Responses")
- **Returns**: List of all responses with user info and response text
- **Authentication**: Required (Bearer token)
- **Authorization**: Only the creator can access

### **2. Submit Bulk Review**
```http
POST /api/intuitions/:id/bulk-review
```
- **Purpose**: Submit all "Landed"/"Not Landed" marks with comments
- **Action**: "Finalize & Send Results" button functionality
- **Authentication**: Required (Bearer token)
- **Authorization**: Only the creator can submit

## 🔄 **Complete Review Flow**

### **Step 1: User Clicks on "to be reviewed" Intuition**
- User sees intuition with status `[to be reviewed]` in Hosted tab
- User clicks on the intuition card
- Navigate to Review screen

### **Step 2: Load Responses for Review**
```javascript
const loadResponsesForReview = async (intuitionId) => {
  try {
    const response = await fetch(`/api/intuitions/${intuitionId}/review-responses`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const data = await response.json();
    if (data.success) {
      setResponses(data.data.responses);
      setIntuition(data.data.intuition);
      setTotalResponses(data.data.totalResponses);
    }
  } catch (error) {
    console.error('Error loading responses:', error);
  }
};
```

### **Step 3: User Reviews Each Response**
- User sees each response with toggle switches
- User marks responses as "Landed" or "Not Landed"
- User adds optional comments
- Frontend tracks all review decisions

### **Step 4: Submit Bulk Review**
```javascript
const submitBulkReview = async (intuitionId, reviews) => {
  try {
    const response = await fetch(`/api/intuitions/${intuitionId}/bulk-review`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ reviews })
    });
    
    const data = await response.json();
    if (data.success) {
      // Navigate back to hosted intuitions
      navigation.navigate('HostedIntuitions');
      // Show success message
      alert('Review submitted successfully!');
    }
  } catch (error) {
    console.error('Error submitting review:', error);
  }
};
```

## 🎯 **API Details**

### **Get Responses for Review**
```http
GET /api/intuitions/:id/review-responses
```

**Response:**
```json
{
  "success": true,
  "data": {
    "intuition": {
      "_id": "intuition_id",
      "description": "What do you see in this image?",
      "image": { ... },
      "responseCount": 20,
      "maxResponses": 20,
      "status": "to_be_reviewed",
      "statusText": "to be reviewed"
    },
    "responses": [
      {
        "_id": "response_id_1",
        "user": {
          "_id": "user_id_1",
          "username": "user1",
          "firstName": "John",
          "lastName": "Doe",
          "avatar": "avatar_url",
          "fullName": "John Doe"
        },
        "response": "I sense a burning sensation, a feeling of loss, like something precious has been taken away.",
        "createdAt": "2024-01-30T10:00:00.000Z",
        "isLanded": null,
        "comment": null
      },
      {
        "_id": "response_id_2",
        "user": {
          "_id": "user_id_2",
          "username": "user2",
          "firstName": "Jane",
          "lastName": "Smith",
          "avatar": "avatar_url",
          "fullName": "Jane Smith"
        },
        "response": "I see darkness and fear, like something is watching from the shadows.",
        "createdAt": "2024-01-30T11:00:00.000Z",
        "isLanded": null,
        "comment": null
      }
    ],
    "totalResponses": 20
  }
}
```

### **Submit Bulk Review**
```http
POST /api/intuitions/:id/bulk-review
```

**Request Body:**
```json
{
  "reviews": [
    {
      "responseId": "response_id_1",
      "isLanded": true,
      "comment": "Perfect match! This captures the exact feeling I was looking for."
    },
    {
      "responseId": "response_id_2",
      "isLanded": false,
      "comment": "Good intuition but not quite what I was expecting."
    },
    {
      "responseId": "response_id_3",
      "isLanded": true
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Bulk review submitted successfully",
  "data": {
    "id": "intuition_id",
    "status": "closed",
    "statusText": "closed",
    "reviewSubmittedAt": "2024-01-30T15:30:00.000Z",
    "totalReviewed": 20
  }
}
```

## 📱 **Frontend Implementation**

### **React Native Review Screen**
```javascript
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Switch, Alert } from 'react-native';

const ReviewIntuitionsScreen = ({ route, navigation }) => {
  const { intuitionId } = route.params;
  const [responses, setResponses] = useState([]);
  const [intuition, setIntuition] = useState(null);
  const [totalResponses, setTotalResponses] = useState(0);
  const [loading, setLoading] = useState(false);
  const [reviews, setReviews] = useState({});

  useEffect(() => {
    loadResponsesForReview();
  }, []);

  const loadResponsesForReview = async () => {
    try {
      const response = await fetch(`/api/intuitions/${intuitionId}/review-responses`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      if (data.success) {
        setResponses(data.data.responses);
        setIntuition(data.data.intuition);
        setTotalResponses(data.data.totalResponses);
        
        // Initialize reviews object
        const initialReviews = {};
        data.data.responses.forEach(resp => {
          initialReviews[resp._id] = {
            responseId: resp._id,
            isLanded: null,
            comment: ''
          };
        });
        setReviews(initialReviews);
      }
    } catch (error) {
      console.error('Error loading responses:', error);
      Alert.alert('Error', 'Failed to load responses');
    }
  };

  const handleToggleLanded = (responseId, isLanded) => {
    setReviews(prev => ({
      ...prev,
      [responseId]: {
        ...prev[responseId],
        isLanded
      }
    }));
  };

  const handleCommentChange = (responseId, comment) => {
    setReviews(prev => ({
      ...prev,
      [responseId]: {
        ...prev[responseId],
        comment
      }
    }));
  };

  const handleSubmitReview = async () => {
    // Validate that all responses have been reviewed
    const reviewArray = Object.values(reviews);
    const unreviewed = reviewArray.filter(r => r.isLanded === null);
    
    if (unreviewed.length > 0) {
      Alert.alert('Incomplete Review', 'Please review all responses before submitting.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/intuitions/${intuitionId}/bulk-review`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          reviews: reviewArray.filter(r => r.isLanded !== null)
        })
      });
      
      const data = await response.json();
      if (data.success) {
        Alert.alert('Success', 'Review submitted successfully!');
        navigation.navigate('HostedIntuitions');
      } else {
        Alert.alert('Error', data.message || 'Failed to submit review');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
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
          <Text style={styles.menuButton}>☰</Text>
        </TouchableOpacity>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Review Intuitions</Text>
          <Text style={styles.responseCount}>{totalResponses} Responses</Text>
        </View>
        <TouchableOpacity>
          <Text style={styles.notificationButton}>🔔</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.subtitle}>Mark impressions that matched your intent.</Text>

      {/* Responses List */}
      <ScrollView style={styles.responsesList}>
        {responses.map((response, index) => (
          <View key={response._id} style={styles.responseCard}>
            <View style={styles.responseHeader}>
              <Text style={[
                styles.landedLabel, 
                { color: reviews[response._id]?.isLanded ? '#4CAF50' : '#FF9800' }
              ]}>
                {reviews[response._id]?.isLanded ? 'Landed' : 'Not Landed'}
              </Text>
              <Switch
                value={reviews[response._id]?.isLanded || false}
                onValueChange={(value) => handleToggleLanded(response._id, value)}
                trackColor={{ false: '#767577', true: '#8b5cf6' }}
                thumbColor={reviews[response._id]?.isLanded ? '#fff' : '#f4f3f4'}
              />
            </View>
            
            <Text style={styles.aiLabel}>Suggested Match by AI</Text>
            
            <Text style={styles.responseText}>
              Responder impression: "{response.response}"
            </Text>
            
            <TextInput
              style={styles.commentInput}
              placeholder="Tell them why it got landed or not..."
              placeholderTextColor="#666"
              value={reviews[response._id]?.comment || ''}
              onChangeText={(text) => handleCommentChange(response._id, text)}
              multiline
              numberOfLines={2}
            />
          </View>
        ))}
      </ScrollView>

      {/* Submit Button */}
      <TouchableOpacity 
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        onPress={handleSubmitReview}
        disabled={loading}
      >
        <Text style={styles.submitButtonText}>
          {loading ? 'Submitting...' : 'Finalize & Send Results'}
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
    marginBottom: 10
  },
  menuButton: {
    fontSize: 24,
    color: '#fff'
  },
  titleContainer: {
    alignItems: 'center'
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff'
  },
  responseCount: {
    fontSize: 14,
    color: '#8b5cf6'
  },
  notificationButton: {
    fontSize: 20
  },
  subtitle: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 20
  },
  responsesList: {
    flex: 1,
    marginBottom: 20
  },
  responseCard: {
    backgroundColor: '#2d2d44',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15
  },
  responseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  landedLabel: {
    fontSize: 16,
    fontWeight: 'bold'
  },
  aiLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 5
  },
  responseText: {
    fontSize: 14,
    color: '#ccc',
    marginBottom: 10,
    fontStyle: 'italic'
  },
  commentInput: {
    backgroundColor: '#1a1a2e',
    borderRadius: 8,
    padding: 10,
    color: '#fff',
    fontSize: 14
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

export default ReviewIntuitionsScreen;
```

## 🔧 **API Testing**

### **Test Get Responses for Review**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/intuitions/INTUITION_ID/review-responses
```

### **Test Submit Bulk Review**
```bash
curl -X POST http://localhost:3000/api/intuitions/INTUITION_ID/bulk-review \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reviews": [
      {
        "responseId": "response_id_1",
        "isLanded": true,
        "comment": "Perfect match!"
      },
      {
        "responseId": "response_id_2",
        "isLanded": false,
        "comment": "Not quite right"
      }
    ]
  }'
```

## 🎯 **Business Rules**

### **Review Requirements**
- ✅ Only creator can review responses
- ✅ Intuition must be in "to be reviewed" status
- ✅ All responses must be reviewed before submission
- ✅ Each response must have isLanded boolean value
- ✅ Comments are optional

### **Status Changes**
- **Before Review**: Status = "to be reviewed"
- **After Review**: Status = "closed"
- **Review Data**: Stored in each response with timestamp

## 📊 **Database Updates**

### **Response Schema Updates**
```javascript
{
  // ... existing fields
  isLanded: {
    type: Boolean,
    default: null
  },
  comment: {
    type: String,
    maxLength: 500,
    default: null
  },
  reviewedAt: {
    type: Date,
    default: null
  },
  reviewedBy: {
    type: ObjectId,
    ref: 'User',
    default: null
  }
}
```

## 🚀 **Next Steps**

1. **Test the new APIs** in Swagger UI
2. **Implement the frontend** using the provided code
3. **Add navigation** from hosted intuitions to review screen
4. **Test the complete flow** from creation to review submission
5. **Add validation** for incomplete reviews

## 🔗 **Related APIs**

- **Get Hosted Intuitions**: `GET /api/intuitions/hosted`
- **Get Responses for Review**: `GET /api/intuitions/:id/review-responses`
- **Submit Bulk Review**: `POST /api/intuitions/:id/bulk-review`
- **Submit Simple Review**: `POST /api/intuitions/:id/review`

---

**🎉 Your review system is now fully implemented and ready for frontend integration!**

**The bulk review functionality matches your screenshot exactly - users can mark all responses as "Landed" or "Not Landed" with comments, then submit everything together!** 