const Product = require('../models/Product');
const Scan = require('../models/Scan');
const Report = require('../models/Report');

// ========================================
// @desc    Add new product
// @route   POST /api/retailer/products
// @access  Private (Retailer role)
// ========================================
exports.addProduct = async (req, res) => {
  try {
    const { name, category, model, brand, description } = req.body;

    // Validate required fields
    if (!name || !category || !model || !brand) {
      return res.status(400).json({
        success: false,
        message: 'Name, category, model, and brand are required'
      });
    }

    // Process uploaded images
    const productImages = [];
    const packagingImages = [];

    if (req.files) {
      if (req.files.productImages) {
        req.files.productImages.forEach(file => {
          productImages.push({
            filename: file.filename,
            path: `uploads/products/${file.filename}`,
            uploadedAt: new Date()
          });
        });
      }

      if (req.files.packagingImages) {
        req.files.packagingImages.forEach(file => {
          packagingImages.push({
            filename: file.filename,
            path: `uploads/products/${file.filename}`,
            uploadedAt: new Date()
          });
        });
      }
    }

    // Validate at least one product image
    if (productImages.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one product image is required'
      });
    }

    // Create product
    const product = await Product.create({
      name,
      category,
      model,
      brand,
      description,
      productImages,
      packagingImages,
      owner: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Product added successfully',
      data: { product }
    });
  } catch (error) {
    console.error('Add product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add product',
      error: error.message
    });
  }
};

// ========================================
// @desc    Get all products owned by retailer
// @route   GET /api/retailer/products
// @access  Private (Retailer role)
// ========================================
exports.getMyProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { category, search } = req.query;
    
    // Build query
    const query = { owner: req.user.id };
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { model: { $regex: search, $options: 'i' } }
      ];
    }

    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Product.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        products,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get my products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message
    });
  }
};

// ========================================
// @desc    Get single product details
// @route   GET /api/retailer/products/:id
// @access  Private (Retailer role)
// ========================================
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { product }
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product',
      error: error.message
    });
  }
};

// ========================================
// @desc    Update product
// @route   PUT /api/retailer/products/:id
// @access  Private (Retailer role)
// ========================================
exports.updateProduct = async (req, res) => {
  try {
    const { name, category, model, brand, description, isActive } = req.body;

    let product = await Product.findOne({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Update fields
    if (name) product.name = name;
    if (category) product.category = category;
    if (model) product.model = model;
    if (brand) product.brand = brand;
    if (description !== undefined) product.description = description;
    if (isActive !== undefined) product.isActive = isActive;

    // Process new uploaded images if any
    if (req.files) {
      if (req.files.productImages) {
        const newProductImages = req.files.productImages.map(file => ({
          filename: file.filename,
          path: `uploads/products/${file.filename}`,
          uploadedAt: new Date()
        }));
        product.productImages.push(...newProductImages);
      }

      if (req.files.packagingImages) {
        const newPackagingImages = req.files.packagingImages.map(file => ({
          filename: file.filename,
          path: `uploads/products/${file.filename}`,
          uploadedAt: new Date()
        }));
        product.packagingImages.push(...newPackagingImages);
      }
    }

    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: { product }
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update product',
      error: error.message
    });
  }
};

// ========================================
// @desc    Add serial numbers to product
// @route   POST /api/retailer/products/:id/serial-numbers
// @access  Private (Retailer role)
// ========================================
exports.addSerialNumbers = async (req, res) => {
  try {
    const { serialNumbers } = req.body; // Array of { code, type }

    if (!serialNumbers || !Array.isArray(serialNumbers) || serialNumbers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Serial numbers array is required'
      });
    }

    const product = await Product.findOne({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Add serial numbers
    const newSerials = serialNumbers.map(sn => ({
      code: sn.code.trim(),
      type: sn.type || 'serial',
      isActive: true,
      addedAt: new Date()
    }));

    product.serialNumbers.push(...newSerials);
    await product.save();

    res.status(200).json({
      success: true,
      message: `${newSerials.length} serial numbers added successfully`,
      data: { serialNumbers: product.serialNumbers }
    });
  } catch (error) {
    // Handle duplicate serial number error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'One or more serial numbers already exist'
      });
    }

    console.error('Add serial numbers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add serial numbers',
      error: error.message
    });
  }
};

// ========================================
// @desc    Get scan activity for retailer's products
// @route   GET /api/retailer/scan-activity
// @access  Private (Retailer role)
// ========================================
exports.getScanActivity = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Get all products owned by this retailer
    const productIds = await Product.find({ owner: req.user.id }).distinct('_id');

    // Get scans for these products
    const scans = await Scan.find({ product: { $in: productIds } })
      .populate('product', 'name brand model category')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Scan.countDocuments({ product: { $in: productIds } });

    res.status(200).json({
      success: true,
      data: {
        scans,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get scan activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch scan activity',
      error: error.message
    });
  }
};

// ========================================
// @desc    Get reports related to retailer's products
// @route   GET /api/retailer/reports
// @access  Private (Retailer role)
// ========================================
exports.getReports = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get all products owned by this retailer
    const productIds = await Product.find({ owner: req.user.id }).distinct('_id');

    const reports = await Report.find({ product: { $in: productIds } })
      .populate('reportedBy', 'name email')
      .populate('product', 'name brand model category')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Report.countDocuments({ product: { $in: productIds } });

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
    console.error('Get reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reports',
      error: error.message
    });
  }
};

// ========================================
// @desc    Respond to a report
// @route   PUT /api/retailer/reports/:id/respond
// @access  Private (Retailer role)
// ========================================
exports.respondToReport = async (req, res) => {
  try {
    const { response, action } = req.body; // action: 'accepted' or 'rejected'

    if (!response || !action) {
      return res.status(400).json({
        success: false,
        message: 'Response and action are required'
      });
    }

    if (!['accepted', 'rejected'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Action must be either "accepted" or "rejected"'
      });
    }

    // Find report
    const report = await Report.findById(req.params.id).populate('product');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Verify ownership
    if (report.product.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to respond to this report'
      });
    }

    // Update report
    report.retailerResponse = {
      respondedBy: req.user.id,
      response,
      action,
      respondedAt: new Date()
    };

    report.status = 'under_review';
    await report.save();

    res.status(200).json({
      success: true,
      message: 'Response submitted successfully',
      data: { report }
    });
  } catch (error) {
    console.error('Respond to report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to respond to report',
      error: error.message
    });
  }
};

// ========================================
// @desc    Get product analytics
// @route   GET /api/retailer/analytics
// @access  Private (Retailer role)
// ========================================
exports.getAnalytics = async (req, res) => {
  try {
    // Get all products owned by retailer
    const products = await Product.find({ owner: req.user.id });

    // Calculate statistics
    const totalProducts = products.length;
    const totalScans = products.reduce((sum, p) => sum + p.totalScans, 0);
    const genuineScans = products.reduce((sum, p) => sum + p.genuineScans, 0);
    const suspiciousScans = products.reduce((sum, p) => sum + p.suspiciousScans, 0);
    const fakeScans = products.reduce((sum, p) => sum + p.fakeScans, 0);

    // Get product IDs
    const productIds = products.map(p => p._id);

    // Get total reports
    const totalReports = await Report.countDocuments({ product: { $in: productIds } });
    const pendingReports = await Report.countDocuments({ 
      product: { $in: productIds },
      status: 'pending'
    });

    // Top products by scans
    const topProducts = products
      .sort((a, b) => b.totalScans - a.totalScans)
      .slice(0, 5)
      .map(p => ({
        id: p._id,
        name: p.name,
        brand: p.brand,
        totalScans: p.totalScans,
        genuineScans: p.genuineScans,
        suspiciousScans: p.suspiciousScans,
        fakeScans: p.fakeScans
      }));

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalProducts,
          totalScans,
          genuineScans,
          suspiciousScans,
          fakeScans,
          totalReports,
          pendingReports
        },
        topProducts
      }
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics',
      error: error.message
    });
  }
};