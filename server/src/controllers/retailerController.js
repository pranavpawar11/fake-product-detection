const Product = require('../models/Product');
const Scan = require('../models/Scan');
const Report = require('../models/Report');
const QRCode = require('qrcode');
const PDFDocument = require('pdfkit');
const archiver = require('archiver');
const fs = require('fs');
const path = require('path');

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
// @desc    Toggle QR code status
// @route   PUT /api/retailer/products/:id/toggle-qr
// @access  Private (Retailer role)
// ========================================
exports.toggleQRStatus = async (req, res) => {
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

    product.qrCode.isEnabled = !product.qrCode.isEnabled;
    await product.save();

    res.status(200).json({
      success: true,
      message: `QR code ${product.qrCode.isEnabled ? 'enabled' : 'disabled'} successfully`,
      data: { isEnabled: product.qrCode.isEnabled }
    });
  } catch (error) {
    console.error('Toggle QR status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle QR status',
      error: error.message
    });
  }
};

// ========================================
// @desc    Download QR code for single product
// @route   GET /api/retailer/products/:id/qr-code
// @access  Private (Retailer role)
// ========================================
exports.downloadQRCode = async (req, res) => {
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

    // Ensure QR code exists
    let qrCodeData = product.qrCode?.code;
    
    // If QR code doesn't exist, create it
    if (!qrCodeData) {
      qrCodeData = `QR-${product._id}`;
      // Update using findByIdAndUpdate to avoid pre-save hook issues
      await Product.findByIdAndUpdate(product._id, {
        $set: {
          'qrCode.code': qrCodeData,
          'qrCode.isEnabled': true,
          'qrCode.generatedAt': new Date()
        }
      });
    }

    // Generate QR code as data URL
    const qrDataURL = await QRCode.toDataURL(qrCodeData, {
      width: 500,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    // Create PDF with QR code
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=QR_${product.name.replace(/\s+/g, '_')}.pdf`);
    
    doc.pipe(res);

    // Add header with colored background
    doc.rect(0, 0, 595, 80).fill('#2563eb');
    
    // Add title
    doc.fillColor('#ffffff')
       .fontSize(24)
       .text('Product Authentication QR Code', 50, 25, { align: 'center' });
    
    doc.moveDown(2);

    // Add Product ID prominently
    doc.fillColor('#000000')
       .fontSize(16)
       .font('Helvetica-Bold')
       .text('Product ID (Required for Verification)', { align: 'center' });
    
    doc.fontSize(20)
       .fillColor('#2563eb')
       .text(product._id.toString(), { align: 'center' });
    
    doc.moveDown();

    // Add separator line
    doc.moveTo(50, doc.y)
       .lineTo(545, doc.y)
       .stroke('#cccccc');
    
    doc.moveDown();

    // Add product details section
    doc.fillColor('#000000')
       .fontSize(14)
       .font('Helvetica-Bold')
       .text('Product Information', { align: 'left' });
    
    doc.moveDown(0.5);
    
    doc.fontSize(12)
       .font('Helvetica');
    
    const productDetailsY = doc.y;
    
    // Left column
    doc.text(`Product Name:`, 50, productDetailsY);
    doc.font('Helvetica-Bold').text(product.name, 180, productDetailsY);
    doc.font('Helvetica').text(`Brand:`, 50, productDetailsY + 20);
    doc.font('Helvetica-Bold').text(product.brand, 180, productDetailsY + 20);
    doc.font('Helvetica').text(`Model:`, 50, productDetailsY + 40);
    doc.font('Helvetica-Bold').text(product.model, 180, productDetailsY + 40);
    doc.font('Helvetica').text(`Category:`, 50, productDetailsY + 60);
    doc.font('Helvetica-Bold').text(product.category, 180, productDetailsY + 60);
    
    doc.y = productDetailsY + 90;
    doc.moveDown();

    // Add QR code section
    doc.fillColor('#000000')
       .fontSize(14)
       .font('Helvetica-Bold')
       .text('QR Code', { align: 'center' });
    
    doc.moveDown(0.5);

    // Center the QR code
    const qrImage = Buffer.from(qrDataURL.split(',')[1], 'base64');
    const qrSize = 250;
    const pageWidth = 595;
    const qrX = (pageWidth - qrSize) / 2;
    
    doc.image(qrImage, qrX, doc.y, {
      width: qrSize,
      height: qrSize
    });
    
    doc.y += qrSize + 10;
    doc.moveDown();
    
    // QR Code value
    doc.fontSize(11)
       .fillColor('#666666')
       .font('Helvetica')
       .text(`QR Code: ${qrCodeData}`, { align: 'center' });
    
    doc.moveDown(0.5);

    // Instructions section
    doc.fontSize(10)
       .fillColor('#000000')
       .font('Helvetica-Bold')
       .text('How to Verify:', { align: 'center' });
    
    doc.fontSize(9)
       .font('Helvetica')
       .fillColor('#444444');
    
    const instructionsY = doc.y;
    doc.text('1. Scan this QR code with the app', 50, instructionsY + 10);
    doc.text('2. Or enter the Product ID shown above', 50, instructionsY + 25);
    doc.text('3. Verify product authenticity instantly', 50, instructionsY + 40);
    
    doc.y = instructionsY + 60;
    doc.moveDown();

    // Footer
    doc.fontSize(8)
       .fillColor('#999999')
       .text('This QR code is unique to this product. Keep it safe and use it to verify authenticity.', 
             50, doc.page.height - 80, 
             { align: 'center', width: 495 });
    
    doc.text(`Generated on: ${new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })}`, { align: 'center' });

    doc.end();
  } catch (error) {
    console.error('Download QR code error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download QR code',
      error: error.message
    });
  }
};

// ========================================
// @desc    Download QR codes in bulk
// @route   POST /api/retailer/products/bulk-qr-download
// @access  Private (Retailer role)
// ========================================
exports.bulkDownloadQRCodes = async (req, res) => {
  try {
    const { productIds } = req.body;

    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Product IDs array is required'
      });
    }

    const products = await Product.find({
      _id: { $in: productIds },
      owner: req.user.id
    });

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No products found'
      });
    }

    // Create ZIP archive
    const archive = archiver('zip', { zlib: { level: 9 } });
    
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename=QR_Codes_Bulk.zip');
    
    archive.pipe(res);

    // Track promises for PDF generation
    const pdfPromises = [];

    // Generate QR code for each product
    for (const product of products) {
      const pdfPromise = new Promise(async (resolve, reject) => {
        try {
          // Ensure QR code exists
          let qrCodeData = product.qrCode?.code;
          
          // If QR code doesn't exist, create it
          if (!qrCodeData) {
            qrCodeData = `QR-${product._id}`;
            // Update using findByIdAndUpdate to avoid pre-save hook issues
            await Product.findByIdAndUpdate(product._id, {
              $set: {
                'qrCode.code': qrCodeData,
                'qrCode.isEnabled': true,
                'qrCode.generatedAt': new Date()
              }
            });
          }

          const qrDataURL = await QRCode.toDataURL(qrCodeData, {
            width: 500,
            margin: 2,
            color: {
              dark: '#000000',
              light: '#FFFFFF'
            }
          });

          const doc = new PDFDocument({ size: 'A4', margin: 50 });
          const buffers = [];

          doc.on('data', buffers.push.bind(buffers));
          doc.on('end', () => {
            const pdfData = Buffer.concat(buffers);
            const filename = `QR_${product.name.replace(/\s+/g, '_')}_${product._id}.pdf`;
            archive.append(pdfData, { name: filename });
            resolve();
          });

          doc.on('error', reject);

          // Add header with colored background
          doc.rect(0, 0, 595, 80).fill('#2563eb');
          
          // Add title
          doc.fillColor('#ffffff')
             .fontSize(24)
             .text('Product Authentication QR Code', 50, 25, { align: 'center' });
          
          doc.moveDown(2);

          // Add Product ID prominently
          doc.fillColor('#000000')
             .fontSize(16)
             .font('Helvetica-Bold')
             .text('Product ID (Required for Verification)', { align: 'center' });
          
          doc.fontSize(20)
             .fillColor('#2563eb')
             .text(product._id.toString(), { align: 'center' });
          
          doc.moveDown();

          // Add separator line
          doc.moveTo(50, doc.y)
             .lineTo(545, doc.y)
             .stroke('#cccccc');
          
          doc.moveDown();

          // Add product details section
          doc.fillColor('#000000')
             .fontSize(14)
             .font('Helvetica-Bold')
             .text('Product Information', { align: 'left' });
          
          doc.moveDown(0.5);
          
          doc.fontSize(12)
             .font('Helvetica');
          
          const productDetailsY = doc.y;
          
          // Left column
          doc.text(`Product Name:`, 50, productDetailsY);
          doc.font('Helvetica-Bold').text(product.name, 180, productDetailsY);
          doc.font('Helvetica').text(`Brand:`, 50, productDetailsY + 20);
          doc.font('Helvetica-Bold').text(product.brand, 180, productDetailsY + 20);
          doc.font('Helvetica').text(`Model:`, 50, productDetailsY + 40);
          doc.font('Helvetica-Bold').text(product.model, 180, productDetailsY + 40);
          doc.font('Helvetica').text(`Category:`, 50, productDetailsY + 60);
          doc.font('Helvetica-Bold').text(product.category, 180, productDetailsY + 60);
          
          doc.y = productDetailsY + 90;
          doc.moveDown();

          // Add QR code section
          doc.fillColor('#000000')
             .fontSize(14)
             .font('Helvetica-Bold')
             .text('QR Code', { align: 'center' });
          
          doc.moveDown(0.5);

          // Center the QR code
          const qrImage = Buffer.from(qrDataURL.split(',')[1], 'base64');
          const qrSize = 250;
          const pageWidth = 595;
          const qrX = (pageWidth - qrSize) / 2;
          
          doc.image(qrImage, qrX, doc.y, {
            width: qrSize,
            height: qrSize
          });
          
          doc.y += qrSize + 10;
          doc.moveDown();
          
          // QR Code value
          doc.fontSize(11)
             .fillColor('#666666')
             .font('Helvetica')
             .text(`QR Code: ${qrCodeData}`, { align: 'center' });
          
          doc.moveDown(0.5);

          // Instructions section
          doc.fontSize(10)
             .fillColor('#000000')
             .font('Helvetica-Bold')
             .text('How to Verify:', { align: 'center' });
          
          doc.fontSize(9)
             .font('Helvetica')
             .fillColor('#444444');
          
          const instructionsY = doc.y;
          doc.text('1. Scan this QR code with the app', 50, instructionsY + 10);
          doc.text('2. Or enter the Product ID shown above', 50, instructionsY + 25);
          doc.text('3. Verify product authenticity instantly', 50, instructionsY + 40);
          
          doc.y = instructionsY + 60;
          doc.moveDown();

          // Footer
          doc.fontSize(8)
             .fillColor('#999999')
             .text('This QR code is unique to this product. Keep it safe and use it to verify authenticity.', 
                   50, doc.page.height - 80, 
                   { align: 'center', width: 495 });
          
          doc.text(`Generated on: ${new Date().toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}`, { align: 'center' });

          doc.end();
        } catch (err) {
          reject(err);
        }
      });

      pdfPromises.push(pdfPromise);
    }

    // Wait for all PDFs to be generated
    await Promise.all(pdfPromises);

    // Finalize the archive
    archive.finalize();

  } catch (error) {
    console.error('Bulk download QR codes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download QR codes',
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
    const { serialNumbers } = req.body;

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

    const productIds = await Product.find({ owner: req.user.id }).distinct('_id');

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
    const { response, action } = req.body;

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

    const report = await Report.findById(req.params.id).populate('product');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    if (report.product.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to respond to this report'
      });
    }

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
    const products = await Product.find({ owner: req.user.id });

    const totalProducts = products.length;
    const totalScans = products.reduce((sum, p) => sum + p.totalScans, 0);
    const genuineScans = products.reduce((sum, p) => sum + p.genuineScans, 0);
    const suspiciousScans = products.reduce((sum, p) => sum + p.suspiciousScans, 0);
    const fakeScans = products.reduce((sum, p) => sum + p.fakeScans, 0);

    const productIds = products.map(p => p._id);

    const totalReports = await Report.countDocuments({ product: { $in: productIds } });
    const pendingReports = await Report.countDocuments({ 
      product: { $in: productIds },
      status: 'pending'
    });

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