const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  scan: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Scan'
  },
  // Report details
  title: {
    type: String,
    required: [true, 'Report title is required'],
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  // Evidence images
  evidenceImages: [{
    filename: String,
    path: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Location where fake product was found
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      index: '2dsphere'
    },
    address: String
  },
  // Report status
  status: {
    type: String,
    enum: ['pending', 'under_review', 'accepted', 'rejected', 'resolved'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  // Retailer response
  retailerResponse: {
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    response: String,
    action: {
      type: String,
      enum: ['accepted', 'rejected']
    },
    respondedAt: Date
  },
  // Admin actions
  adminActions: [{
    actionBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    action: String,
    notes: String,
    actionAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Resolution
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolvedAt: Date,
  resolutionNotes: String
}, {
  timestamps: true
});

// Indexes for faster queries
reportSchema.index({ reportedBy: 1, createdAt: -1 });
reportSchema.index({ product: 1, status: 1 });
reportSchema.index({ status: 1, priority: 1 });

module.exports = mongoose.model('Report', reportSchema);