const mongoose = require('mongoose');

const scanSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  // Scanned image
  scannedImage: {
    filename: String,
    path: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  // AI verification result
  aiMatchScore: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  authenticityResult: {
    type: String,
    enum: ['Genuine', 'Suspicious', 'Fake'],
    required: true
  },
  // Serial number verification (if provided)
  serialVerification: {
    code: String,
    isValid: Boolean,
    verifiedAt: Date
  },
  // Scan metadata
  scanType: {
    type: String,
    enum: ['image', 'qr', 'barcode', 'serial'],
    required: true
  },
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
  deviceInfo: {
    userAgent: String,
    ip: String
  }
}, {
  timestamps: true
});

// Indexes for faster queries
scanSchema.index({ user: 1, createdAt: -1 });
scanSchema.index({ product: 1, createdAt: -1 });
scanSchema.index({ authenticityResult: 1 });

module.exports = mongoose.model('Scan', scanSchema);