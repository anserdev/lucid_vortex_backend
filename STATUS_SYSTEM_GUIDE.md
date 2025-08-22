# 🎯 Status System Implementation Guide

## ✅ **Status System Successfully Implemented!**

Your backend now includes a comprehensive status tracking system for intuitions that matches your UI requirements. The status appears as `[in progress]`, `[to be reviewed]`, or `[closed]` on the intuition cards.

## 🔄 **Status Logic**

### **Status Conditions:**

1. **`[in progress]`** 
   - **When**: 7 days haven't passed AND less than 20 responses
   - **Display**: Shows on cards in both Submitted and Hosted tabs

2. **`[to be reviewed]`**
   - **When**: 7 days have passed OR 20 responses reached, but review not submitted
   - **Display**: Shows on cards in Hosted tab
   - **Action**: User can click card to navigate to Review screen

3. **`[closed]`**
   - **When**: Review has been submitted (regardless of time/responses)
   - **Display**: Shows on cards in Hosted tab
   - **Action**: No further actions possible

## 🔗 **New API Endpoints**

### **Submit Review**
```http
POST /api/intuitions/:id/review
```
- **Purpose**: Submit review for an intuition (changes status to closed)
- **Authentication**: Required (Bearer token)
- **Authorization**: Only the creator can submit review
- **Response**: Returns updated status information

### **Updated Response Format**
All intuition endpoints now include status information:
```json
{
  "success": true,
  "data": [
    {
      "_id": "intuition_id",
      "user": { ... },
      "image": { ... },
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
      "createdAt": "2024-01-30T10:00:00.000Z"
    }
  ]
}
```

## 📱 **UI Integration**

### **Frontend Status Display**
```javascript
const IntuitionCard = ({ intuition }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'in_progress':
        return '#4CAF50'; // Green
      case 'to_be_reviewed':
        return '#FF9800'; // Orange
      case 'closed':
        return '#9E9E9E'; // Gray
      default:
        return '#4CAF50';
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.title}>{intuition.description}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(intuition.status) }]}>
          <Text style={styles.statusText}>[{intuition.statusText}]</Text>
        </View>
      </View>
      
      <Image source={{ uri: intuition.image.medium }} style={styles.image} />
      
      <Text style={styles.responseCount}>
        {intuition.responseCount}/{intuition.maxResponses} responses
      </Text>
      
      <Text style={styles.expiresAt}>
        Expires: {new Date(intuition.expiresAt).toLocaleDateString()}
      </Text>
    </View>
  );
};
```

### **Review Screen Integration**
```javascript
const ReviewScreen = ({ intuitionId }) => {
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(false);

  const submitReview = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/intuitions/${intuitionId}/review`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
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
      alert('Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Review Intuitions</Text>
      <Text style={styles.subtitle}>{responses.length} Responses</Text>
      
      {/* Response cards with landed/not landed toggles */}
      <ScrollView>
        {responses.map((response, index) => (
          <ResponseCard 
            key={index}
            response={response}
            onToggleLanded={(isLanded) => {
              // Handle landed toggle
            }}
            onAddComment={(comment) => {
              // Handle comment addition
            }}
          />
        ))}
      </ScrollView>
      
      <TouchableOpacity 
        style={styles.submitButton}
        onPress={submitReview}
        disabled={loading}
      >
        <Text style={styles.submitButtonText}>
          {loading ? 'Submitting...' : 'Finalize & Send Results'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};
```

## 🎯 **Status Flow Examples**

### **Example 1: New Intuition**
```javascript
// Create new intuition
const newIntuition = {
  status: "in_progress",
  statusText: "in progress",
  responseCount: 0,
  maxResponses: 20,
  expiresAt: "2024-02-06T10:00:00.000Z" // 7 days from now
};
// UI shows: [in progress]
```

### **Example 2: Time Expired**
```javascript
// After 7 days or 20 responses
const expiredIntuition = {
  status: "to_be_reviewed",
  statusText: "to be reviewed",
  responseCount: 15,
  maxResponses: 20,
  expiresAt: "2024-01-25T10:00:00.000Z" // Past date
};
// UI shows: [to be reviewed]
```

### **Example 3: Review Submitted**
```javascript
// After submitting review
const closedIntuition = {
  status: "closed",
  statusText: "closed",
  responseCount: 15,
  maxResponses: 20,
  expiresAt: "2024-01-25T10:00:00.000Z",
  reviewSubmittedAt: "2024-01-30T15:30:00.000Z",
  reviewSubmittedBy: "user_id"
};
// UI shows: [closed]
```

## 🔧 **API Testing**

### **Test Status Changes**
```bash
# 1. Create intuition
curl -X POST http://localhost:3000/api/intuitions \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "image=@test-image.jpg" \
  -F "description=Test intuition" \
  -F "question=What do you see?"

# 2. Check initial status (should be "in progress")
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/intuitions/hosted

# 3. Submit review (changes status to "closed")
curl -X POST http://localhost:3000/api/intuitions/INTUITION_ID/review \
  -H "Authorization: Bearer YOUR_TOKEN"

# 4. Check final status (should be "closed")
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/intuitions/hosted
```

## 📊 **Database Schema Updates**

### **New Fields Added:**
```javascript
{
  // ... existing fields
  reviewStatus: {
    type: String,
    enum: ['in_progress', 'to_be_reviewed', 'closed'],
    default: 'in_progress'
  },
  reviewSubmittedAt: {
    type: Date,
    default: null
  },
  reviewSubmittedBy: {
    type: ObjectId,
    ref: 'User',
    default: null
  }
}
```

### **Virtual Fields:**
```javascript
// Automatically calculated status
status: 'in_progress' | 'to_be_reviewed' | 'closed'

// Human-readable status text
statusText: 'in progress' | 'to be reviewed' | 'closed'
```

## 🎨 **UI Status Colors**

### **Recommended Color Scheme:**
- **`[in progress]`**: Green (#4CAF50) - Active and ongoing
- **`[to be reviewed]`**: Orange (#FF9800) - Attention needed
- **`[closed]`**: Gray (#9E9E9E) - Completed

### **Status Badge Component:**
```javascript
const StatusBadge = ({ status }) => {
  const colors = {
    'in_progress': '#4CAF50',
    'to_be_reviewed': '#FF9800',
    'closed': '#9E9E9E'
  };

  return (
    <View style={[styles.badge, { backgroundColor: colors[status] }]}>
      <Text style={styles.badgeText}>[{status.replace('_', ' ')}]</Text>
    </View>
  );
};
```

## 🚀 **Next Steps**

1. **Test the status system** in Swagger UI
2. **Update your frontend** to display status badges
3. **Implement the review screen** with landed/not landed toggles
4. **Add status-based navigation** (click cards to go to review screen)
5. **Test the complete flow** from creation to review submission

## 🔗 **Useful Links**

- **Swagger Documentation**: `http://localhost:3000/api-docs`
- **Test Review Submission**: `POST /api/intuitions/:id/review`
- **Check Status**: All intuition endpoints now include status

---

**🎉 Your status system is now fully implemented and ready for frontend integration!**

**The status badges will now appear on your intuition cards exactly as shown in your UI screenshots!** 