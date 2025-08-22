const mongoose = require('mongoose');

const intuitionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  image: {
    publicId: {
      type: String,
      required: [true, 'Image public ID is required'],
      trim: true
    },
    url: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true
    },
    thumbnail: {
      type: String,
      trim: true
    },
    small: {
      type: String,
      trim: true
    },
    medium: {
      type: String,
      trim: true
    },
    large: {
      type: String,
      trim: true
    }
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  question: {
    type: String,
    required: [true, 'Question is required'],
    trim: true,
    maxlength: [500, 'Question cannot exceed 500 characters']
  },
  aiAssistance: {
    type: Boolean,
    default: false
  },
  responses: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    response: {
      type: String,
      required: true,
      trim: true,
      maxlength: [1000, 'Response cannot exceed 1000 characters']
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    // Review fields (added when creator reviews responses)
    isLanded: {
      type: Boolean,
      default: null
    },
    comment: {
      type: String,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
      default: null
    },
    reviewedAt: {
      type: Date,
      default: null
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  }],
  responseCount: {
    type: Number,
    default: 0
  },
  maxResponses: {
    type: Number,
    default: 1
  },
  expiresAt: {
    type: Date,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isExpired: {
    type: Boolean,
    default: false
  },
  // Track which users have responded to this intuition
  respondedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  // Review status tracking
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
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for remaining responses
intuitionSchema.virtual('remainingResponses').get(function() {
  return Math.max(0, this.maxResponses - this.responseCount);
});

// Virtual for days remaining
intuitionSchema.virtual('daysRemaining').get(function() {
  const now = new Date();
  const diffTime = this.expiresAt - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
});

// Virtual for isExpired
intuitionSchema.virtual('isExpiredVirtual').get(function() {
  return new Date() > this.expiresAt || this.responseCount >= this.maxResponses;
});

// Virtual for status calculation
intuitionSchema.virtual('status').get(function() {
  // If review is already submitted, it's closed
  if (this.reviewStatus === 'closed') {
    return 'closed';
  }
  
  // Check if time expired or max responses reached
  const isExpired = new Date() > this.expiresAt;
  const isMaxResponsesReached = this.responseCount >= this.maxResponses; // Now 20
  
  // If expired or max responses reached, it's to be reviewed
  if (isExpired || isMaxResponsesReached) {
    return 'to_be_reviewed';
  }
  
  // Otherwise, it's in progress
  return 'in_progress';
});

// Virtual for status display text
intuitionSchema.virtual('statusText').get(function() {
  const status = this.status;
  switch (status) {
    case 'in_progress':
      return 'in progress';
    case 'to_be_reviewed':
      return 'to be reviewed';
    case 'closed':
      return 'closed';
    default:
      return 'in progress';
  }
});

// Index for better query performance
intuitionSchema.index({ user: 1, createdAt: -1 });
intuitionSchema.index({ expiresAt: 1 });
intuitionSchema.index({ isActive: 1, isExpired: 1 });
intuitionSchema.index({ respondedBy: 1 }); // New index for tracking responses
intuitionSchema.index({ reviewStatus: 1 }); // Index for review status

// Pre-save middleware to set expiration date (7 days from creation)
intuitionSchema.pre('save', function(next) {
  if (this.isNew) {
    this.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  }
  next();
});

// Pre-save middleware to update isExpired status
intuitionSchema.pre('save', function(next) {
  this.isExpired = this.isExpiredVirtual;
  next();
});

// Static method to find active intuitions
intuitionSchema.statics.findActive = function() {
  return this.find({
    isActive: true,
    isExpired: false,
    expiresAt: { $gt: new Date() },
    responseCount: { $lt: 20 }
  });
};

// Static method to find intuitions by user
intuitionSchema.statics.findByUser = function(userId) {
  return this.find({ user: userId }).sort({ createdAt: -1 });
};

// Static method to find intuitions responded by user
intuitionSchema.statics.findRespondedByUser = function(userId) {
  return this.find({ respondedBy: userId }).sort({ createdAt: -1 });
};

// Static method to find all challenges (active intuitions)
intuitionSchema.statics.findChallenges = function() {
  return this.find({
    isActive: true,
    isExpired: false,
    expiresAt: { $gt: new Date() },
    responseCount: { $lt: 20 }
  }).sort({ createdAt: -1 });
};

// Instance method to add response
intuitionSchema.methods.addResponse = function(userId, responseText) {
  if (this.isExpired) {
    throw new Error('Intuition has expired');
  }

  if (this.responseCount >= this.maxResponses) {
    throw new Error('Maximum responses reached');
  }

  // Check if user has already responded
  if (this.respondedBy.includes(userId)) {
    throw new Error('You have already responded to this intuition');
  }

  this.responses.push({
    user: userId,
    response: responseText
  });

  this.responseCount = this.responses.length;
  this.respondedBy.push(userId); // Track that this user has responded

  // Check if max responses reached
  if (this.responseCount >= this.maxResponses) {
    this.isExpired = true;
  }

  return this.save();
};

// Instance method to submit review
intuitionSchema.methods.submitReview = function(userId) {
  // Only the creator can submit review
  if (this.user.toString() !== userId) {
    throw new Error('Only the creator can submit review');
  }

  // Check if review can be submitted
  const status = this.status;
  if (status !== 'to_be_reviewed') {
    throw new Error(`Review cannot be submitted. Current status: ${status}`);
  }

  // Update review status
  this.reviewStatus = 'closed';
  this.reviewSubmittedAt = new Date();
  this.reviewSubmittedBy = userId;

  return this.save();
};

// Instance method to get public data (without private question)
intuitionSchema.methods.getPublicData = function() {
  const intuition = this.toObject();
  delete intuition.question; // Remove private question
  return intuition;
};

// Instance method to get image URL only
intuitionSchema.methods.getImageUrl = function() {
  return this.image ? this.image.url : null;
};

// Instance method to transform response for API (with image URL only)
intuitionSchema.methods.toApiResponse = function() {
  const intuition = this.toObject();
  delete intuition.question; // Remove private question
  
  // Replace image object with URL only
  if (intuition.image) {
    intuition.image = this.getImageUrl();
  }
  
  return intuition;
};

// Instance method to transform response for API (with image URL only) - includes question for hosted intuitions
intuitionSchema.methods.toHostedApiResponse = function() {
  const intuition = this.toObject();
  // Keep the question field for hosted intuitions
  
  // Replace image object with URL only
  if (intuition.image) {
    intuition.image = this.getImageUrl();
  }
  
  return intuition;
};

module.exports = mongoose.model('Intuition', intuitionSchema); 