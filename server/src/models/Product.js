const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Product name cannot exceed 200 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Electronics',
      'Clothing',
      'Footwear',
      'Cosmetics',
      'Accessories',
      'Pharmaceuticals',
      'Food & Beverages',
      'Automotive',
      'Toys',
      'Other'
    ]
  },
  model: {
    type: String,
    required: [true, 'Model number is required'],
    trim: true
  },
  brand: {
    type: String,
    required: [true, 'Brand name is required'],
    trim: true
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  // Official product images (reference images for AI comparison)
  productImages: [{
    filename: String,
    path: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Packaging images
  packagingImages: [{
    filename: String,
    path: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Serial numbers / QR codes / Barcodes
  serialNumbers: [{
    code: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ['serial', 'qr', 'barcode'],
      default: 'serial'
    },
    isActive: {
      type: Boolean,
      default: true
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // QR Code Configuration
  qrCode: {
    isEnabled: {
      type: Boolean,
      default: true
    },
    code: {
      type: String,
      sparse: true
    },
    generatedAt: {
      type: Date,
      default: Date.now
    }
  },
  // Owner (Retailer/Brand)
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  // Statistics
  totalScans: {
    type: Number,
    default: 0
  },
  genuineScans: {
    type: Number,
    default: 0
  },
  suspiciousScans: {
    type: Number,
    default: 0
  },
  fakeScans: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for faster queries
productSchema.index({ owner: 1, category: 1 });

// Compound index for serial numbers - sparse to allow empty arrays
productSchema.index({ 'serialNumbers.code': 1 }, { 
  unique: true, 
  sparse: true,
  partialFilterExpression: { 'serialNumbers.code': { $exists: true, $ne: null } }
});

// Generate unique QR code before saving
productSchema.pre('save', function() {
  if (this.isNew && !this.qrCode.code) {
    // Generate QR code using product ID
    this.qrCode.code = `QR-${this._id}`;
  }
});

module.exports = mongoose.model('Product', productSchema);