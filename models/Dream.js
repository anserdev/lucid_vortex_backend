
const mongoose = require('mongoose');

const dreamSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  description: {
    type: String,
    required: true,
    trim: true
  },

  image: {
    publicId: String,
    url: String,
    thumbnail: String,
    small: String,
    medium: String,
    large: String
  },

  emotions: [{
    type: String,
    enum: ['calm', 'scary', 'happy', 'lucid', 'confused']
  }],

  isLucidDream: {
    type: Boolean,
    default: false
  },

  lucidMethod: {
    type: String,
    enum: ['mild', 'wild', 'dild', 'fild', 'ssild', 'wbtb', 'rcild', 'deild', 'ha'],
    required: function () {
      return this.isLucidDream;
    }
  },

  lucidDescription: [{
    type: String
  }],

  isPublic: {
    type: Boolean,
    default: false
  },

  dreamDate: {
    type: Date,
    default: Date.now
  },

  // NEW FIELD for shared dreams
  sharedWith: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]

}, {
  timestamps: true
});

// Image URL
dreamSchema.methods.getImageUrl = function () {
  return this.image ? this.image.url : null;
};

// API response for public view
dreamSchema.methods.toApiResponse = function () {
  const dream = this.toObject();
  if (dream.image) {
    dream.image = this.getImageUrl();
  }
  return dream;
};

// API response for owner view
dreamSchema.methods.toOwnDreamResponse = function () {
  const dream = this.toObject();
  if (dream.image) {
    dream.image = this.getImageUrl();
  }
  return dream;
};

// API response for shared dreams
dreamSchema.methods.toSharedDreamResponse = function (sharedByUser) {
  const dream = this.toObject();
  if (dream.image) {
    dream.image = this.getImageUrl();
  }
  dream.sharedBy = {
    username: sharedByUser.username,
    fullName: `${sharedByUser.firstName} ${sharedByUser.lastName}`
  };
  return dream;
};

// Permission check
// dreamSchema.methods.canView = function (userId) {
//   return (
//     this.user.toString() === userId.toString() ||
//     this.isPublic ||
//     this.sharedWith.some(id => id.toString() === userId.toString())
//   );
// };

dreamSchema.methods.canView = function (userId) {
  if (!userId) return false;

  const isOwner = this.user._id.toString() === userId;
  const isShared = this.sharedWith.some(id => id.toString() === userId);
  const isPublic = this.isPublic;

  return isOwner || isShared || isPublic;
};
// Find by user
dreamSchema.statics.findByUser = function (userId) {
  return this.find({ user: userId }).sort({ dreamDate: -1 });
};

// Find public dreams
dreamSchema.statics.findPublic = function () {
  return this.find({ isPublic: true })
    .populate('user', 'username firstName lastName avatar')
    .sort({ dreamDate: -1 });
};

// Find lucid dreams
dreamSchema.statics.findLucid = function (userId = null) {
  const query = { isLucidDream: true };
  if (userId) {
    query.user = userId;
  }
  return this.find(query)
    .populate('user', 'username firstName lastName avatar')
    .sort({ dreamDate: -1 });
};

// Find non-lucid dreams
dreamSchema.statics.findNonLucid = function (userId = null) {
  const query = { isLucidDream: false };
  if (userId) {
    query.user = userId;
  }
  return this.find(query)
    .populate('user', 'username firstName lastName avatar')
    .sort({ dreamDate: -1 });
};

module.exports = mongoose.model('Dream', dreamSchema);
