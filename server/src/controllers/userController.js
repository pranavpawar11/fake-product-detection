const Product = require('../models/Product');
const Scan = require('../models/Scan');
const Report = require('../models/Report');
const aiService = require('../services/aiService');
const path = require('path');

// ========================================
// @desc    Scan product by image
// @route   POST /api/user/scan-product
// @access  Private (User role)
// ========================================
exports.scanProduct = async (req, res) => {
  try {
    const { productId, serialNumber, location } = req.body;
 
    // Validate product ID presence
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }
 
    // Trim whitespace/newlines — mobile keyboards sometimes add invisible characters
    const trimmedProductId = productId.trim();
 
    // Validate it's a proper 24-char hex MongoDB ObjectId BEFORE querying
    // This prevents the CastError 500 when mobile sends a corrupted/truncated ID
    if (!mongoose.isValidObjectId(trimmedProductId)) {
      return res.status(400).json({
        success: false,
        message: `Invalid Product ID format (got ${trimmedProductId.length} chars, need 24). Please check the ID and try again.`
      });
    }
 
    // Check if scan image is uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a product image for scanning'
      });
    }
 
    // Find product
    const product = await Product.findById(trimmedProductId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
 
    // Check if product has reference images
    if (!product.productImages || product.productImages.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Product does not have reference images for comparison'
      });
    }
 
    // Get the first reference image path
    const originalImagePath = product.productImages[0].path;
    const scannedImagePath = `uploads/scans/${req.file.filename}`;
 
    // Call AI service to compare images (pass all product images for better accuracy)
    const allProductImagePaths = product.productImages.map(img => img.path);
    let aiResult;
    try {
      aiResult = await aiService.compareImages(allProductImagePaths, scannedImagePath);
    } catch (aiError) {
      return res.status(500).json({
        success: false,
        message: aiError.message
      });
    }
 
    // Serial number verification (if provided)
    let serialVerification = null;
    if (serialNumber) {
      const serialMatch = product.serialNumbers.find(
        s => s.code === serialNumber && s.isActive
      );
      serialVerification = {
        code: serialNumber,
        isValid: !!serialMatch,
        verifiedAt: new Date()
      };
    }
 
    // Parse location if provided
    let locationData = null;
    if (location) {
      try {
        const loc = typeof location === 'string' ? JSON.parse(location) : location;
        if (loc.latitude && loc.longitude) {
          locationData = {
            type: 'Point',
            coordinates: [loc.longitude, loc.latitude],
            address: loc.address || null
          };
        }
      } catch (error) {
        console.error('Location parsing error:', error);
      }
    }
 
    // Create scan record
    const scan = await Scan.create({
      user: req.user.id,
      product: trimmedProductId,
      scannedImage: {
        filename: req.file.filename,
        path: scannedImagePath,
        uploadedAt: new Date()
      },
      aiMatchScore: aiResult.similarityScore,
      authenticityResult: aiResult.authenticity,
      serialVerification,
      scanType: serialNumber ? 'serial' : 'image',
      location: locationData,
      deviceInfo: {
        userAgent: req.headers['user-agent'],
        ip: req.ip || req.connection.remoteAddress
      }
    });
 
    // Update product statistics
    product.totalScans += 1;
    if (aiResult.authenticity === 'Genuine') {
      product.genuineScans += 1;
    } else if (aiResult.authenticity === 'Suspicious') {
      product.suspiciousScans += 1;
    } else {
      product.fakeScans += 1;
    }
    await product.save();
 
    // Populate scan with product details
    await scan.populate('product', 'name brand model category');
 
    res.status(200).json({
      success: true,
      message: 'Product scanned successfully',
      data: {
        scan: {
          id: scan._id,
          aiMatchScore: scan.aiMatchScore,
          authenticityResult: scan.authenticityResult,
          scannedImage: `/uploads/scans/${req.file.filename}`,
          serialVerification: scan.serialVerification,
          product: scan.product,
          scannedAt: scan.createdAt
        }
      }
    });
  } catch (error) {
    console.error('Scan product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to scan product',
      error: error.message
    });
  }
};
 
 

// ========================================
// @desc    Get user's scan history
// @route   GET /api/user/scan-history
// @access  Private (User role)
// ========================================
exports.getScanHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get scans with pagination
    const scans = await Scan.find({ user: req.user.id })
      .populate('product', 'name brand model category productImages')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Get total count
    const total = await Scan.countDocuments({ user: req.user.id });

    res.status(200).json({
      success: true,
      data: {
        scans: scans.map(scan => ({
          id: scan._id,
          product: scan.product,
          aiMatchScore: scan.aiMatchScore,
          authenticityResult: scan.authenticityResult,
          scannedImage: scan.scannedImage ? `/${scan.scannedImage.path}` : null,
          serialVerification: scan.serialVerification,
          scanType: scan.scanType,
          scannedAt: scan.createdAt
        })),
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get scan history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch scan history',
      error: error.message
    });
  }
};

// ========================================
// @desc    Report fake product
// @route   POST /api/user/report-fake
// @access  Private (User role)
// ========================================
exports.reportFakeProduct = async (req, res) => {
  try {
    const { productId, scanId, title, description, location } = req.body;

    // Validate required fields
    if (!productId || !title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Product ID, title, and description are required'
      });
    }

    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Verify scan if provided
    if (scanId) {
      const scan = await Scan.findOne({ _id: scanId, user: req.user.id });
      if (!scan) {
        return res.status(404).json({
          success: false,
          message: 'Scan not found or unauthorized'
        });
      }
    }

    // Process evidence images
    const evidenceImages = req.files ? req.files.map(file => ({
      filename: file.filename,
      path: `uploads/scans/${file.filename}`,
      uploadedAt: new Date()
    })) : [];

    // Parse location
    let locationData = null;
    if (location) {
      try {
        const loc = typeof location === 'string' ? JSON.parse(location) : location;
        if (loc.latitude && loc.longitude) {
          locationData = {
            type: 'Point',
            coordinates: [loc.longitude, loc.latitude],
            address: loc.address || null
          };
        }
      } catch (error) {
        console.error('Location parsing error:', error);
      }
    }

    // Create report
    const report = await Report.create({
      reportedBy: req.user.id,
      product: productId,
      scan: scanId || null,
      title,
      description,
      evidenceImages,
      location: locationData,
      status: 'pending',
      priority: 'medium'
    });

    // Populate report
    await report.populate([
      { path: 'reportedBy', select: 'name email' },
      { path: 'product', select: 'name brand model category' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Fake product report submitted successfully',
      data: { report }
    });
  } catch (error) {
    console.error('Report fake product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit report',
      error: error.message
    });
  }
};

// ========================================
// @desc    Get user's reports
// @route   GET /api/user/my-reports
// @access  Private (User role)
// ========================================
exports.getMyReports = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reports = await Report.find({ reportedBy: req.user.id })
      .populate('product', 'name brand model category')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Report.countDocuments({ reportedBy: req.user.id });

    res.status(200).json({
      success: true,
      data: {
        reports,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get my reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reports',
      error: error.message
    });
  }
};

// ========================================
// @desc    Verify product by serial number
// @route   POST /api/user/verify-serial
// @access  Public
// ========================================
exports.verifySerial = async (req, res) => {
  try {
    const { productId, serialNumber } = req.body;

    if (!productId || !serialNumber) {
      return res.status(400).json({
        success: false,
        message: 'Product ID and serial number are required'
      });
    }

    // Find product
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
        data: {
          isValid: false,
          message: 'Invalid Product ID'
        }
      });
    }

    // Check if serial number exists in the product
    const serial = product.serialNumbers.find(
      sn => sn.code.toLowerCase() === serialNumber.toLowerCase()
    );

    if (!serial) {
      // Update product statistics only (don't create scan without required fields)
      product.fakeScans += 1;
      product.totalScans += 1;
      await product.save();

      return res.status(200).json({
        success: true,
        data: {
          isValid: false,
          message: 'Serial number not found. This product may be counterfeit.'
        }
      });
    }

    // Check if serial is active
    if (!serial.isActive) {
      return res.status(200).json({
        success: true,
        data: {
          isValid: false,
          message: 'This serial number has been deactivated. Please contact the manufacturer.'
        }
      });
    }

    // Update product statistics only (don't create scan without required fields)
    product.genuineScans += 1;
    product.totalScans += 1;
    await product.save();

    res.status(200).json({
      success: true,
      data: {
        isValid: true,
        message: 'Serial number verified successfully',
        product: {
          name: product.name,
          brand: product.brand,
          model: product.model,
          category: product.category
        }
      }
    });
  } catch (error) {
    console.error('Verify serial error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify serial number',
      error: error.message
    });
  }
};

// ========================================
// @desc    Verify product by QR code
// @route   POST /api/user/verify-qr
// @access  Public
// ========================================
exports.verifyQR = async (req, res) => {
  try {
    const { qrCode } = req.body;

    if (!qrCode) {
      return res.status(400).json({
        success: false,
        message: 'QR code is required'
      });
    }

    // Find product by QR code
    const product = await Product.findOne({ 'qrCode.code': qrCode });

    if (!product) {
      return res.status(200).json({
        success: true,
        data: {
          isValid: false,
          message: 'QR code not recognized. This product may be counterfeit.',
          warning: 'Invalid QR Code'
        }
      });
    }

    // Check if QR is enabled
    if (!product.qrCode.isEnabled) {
      return res.status(200).json({
        success: true,
        data: {
          isValid: false,
          message: 'This QR code has been disabled by the manufacturer.',
          warning: 'QR Code Disabled',
          product: {
            name: product.name,
            brand: product.brand,
            model: product.model,
            category: product.category
          }
        }
      });
    }

    // Check if product is active
    if (!product.isActive) {
      return res.status(200).json({
        success: true,
        data: {
          isValid: false,
          message: 'This product has been deactivated. Please contact the manufacturer.',
          warning: 'Product Inactive'
        }
      });
    }

    // Update product statistics only (don't create scan without required fields)
    product.genuineScans += 1;
    product.totalScans += 1;
    await product.save();

    res.status(200).json({
      success: true,
      data: {
        isValid: true,
        message: 'Product verified successfully',
        product: {
          name: product.name,
          brand: product.brand,
          model: product.model,
          category: product.category,
          description: product.description
        }
      }
    });
  } catch (error) {
    console.error('Verify QR error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify QR code',
      error: error.message
    });
  }
};