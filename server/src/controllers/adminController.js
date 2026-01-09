const User = require('../models/User');
const Product = require('../models/Product');
const Scan = require('../models/Scan');
const Report = require('../models/Report');

// ========================================
// @desc    Get pending retailer approvals
// @route   GET /api/admin/pending-retailers
// @access  Private (Admin role)
// ========================================
exports.getPendingRetailers = async (req, res) => {
  try {
    const retailers = await User.find({
      role: 'retailer',
      isApproved: false,
      isBlocked: false
    }).select('-password');

    res.status(200).json({
      success: true,
      data: { retailers }
    });
  } catch (error) {
    console.error('Get pending retailers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pending retailers',
      error: error.message
    });
  }
};

// ========================================
// @desc    Approve retailer
// @route   PUT /api/admin/approve-retailer/:id
// @access  Private (Admin role)
// ========================================
exports.approveRetailer = async (req, res) => {
  try {
    const retailer = await User.findOne({
      _id: req.params.id,
      role: 'retailer'
    });

    if (!retailer) {
      return res.status(404).json({
        success: false,
        message: 'Retailer not found'
      });
    }

    if (retailer.isApproved) {
      return res.status(400).json({
        success: false,
        message: 'Retailer is already approved'
      });
    }

    retailer.isApproved = true;
    retailer.approvedBy = req.user.id;
    retailer.approvedAt = new Date();
    await retailer.save();

    res.status(200).json({
      success: true,
      message: 'Retailer approved successfully',
      data: { retailer }
    });
  } catch (error) {
    console.error('Approve retailer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve retailer',
      error: error.message
    });
  }
};

// ========================================
// @desc    Block/unblock user or retailer
// @route   PUT /api/admin/block-user/:id
// @access  Private (Admin role)
// ========================================
exports.blockUser = async (req, res) => {
  try {
    const { block } = req.body; // true to block, false to unblock

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot block admin users'
      });
    }

    user.isBlocked = block === true;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${block ? 'blocked' : 'unblocked'} successfully`,
      data: { user }
    });
  } catch (error) {
    console.error('Block user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user status',
      error: error.message
    });
  }
};

// ========================================
// @desc    Get all users with filters
// @route   GET /api/admin/users
// @access  Private (Admin role)
// ========================================
exports.getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const { role, isBlocked, isApproved, search } = req.query;

    // Build query
    const query = {};
    if (role) query.role = role;
    if (isBlocked !== undefined) query.isBlocked = isBlocked === 'true';
    if (isApproved !== undefined) query.isApproved = isApproved === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { businessName: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
};

// ========================================
// @desc    Get all reports with filters
// @route   GET /api/admin/reports
// @access  Private (Admin role)
// ========================================
exports.getAllReports = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const { status, priority } = req.query;

    // Build query
    const query = {};
    if (status) query.status = status;
    if (priority) query.priority = priority;

    const reports = await Report.find(query)
      .populate('reportedBy', 'name email')
      .populate('product', 'name brand model category owner')
      .populate('product.owner', 'name businessName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Report.countDocuments(query);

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
    console.error('Get all reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reports',
      error: error.message
    });
  }
};

// ========================================
// @desc    Update report status
// @route   PUT /api/admin/reports/:id
// @access  Private (Admin role)
// ========================================
exports.updateReportStatus = async (req, res) => {
  try {
    const { status, priority, notes } = req.body;

    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Update fields
    if (status) report.status = status;
    if (priority) report.priority = priority;

    // Add admin action
    if (notes) {
      report.adminActions.push({
        actionBy: req.user.id,
        action: status || 'status_update',
        notes,
        actionAt: new Date()
      });
    }

    await report.save();

    res.status(200).json({
      success: true,
      message: 'Report updated successfully',
      data: { report }
    });
  } catch (error) {
    console.error('Update report status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update report',
      error: error.message
    });
  }
};

// ========================================
// @desc    Resolve report
// @route   PUT /api/admin/reports/:id/resolve
// @access  Private (Admin role)
// ========================================
exports.resolveReport = async (req, res) => {
  try {
    const { resolutionNotes } = req.body;

    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    report.status = 'resolved';
    report.resolvedBy = req.user.id;
    report.resolvedAt = new Date();
    report.resolutionNotes = resolutionNotes;

    await report.save();

    res.status(200).json({
      success: true,
      message: 'Report resolved successfully',
      data: { report }
    });
  } catch (error) {
    console.error('Resolve report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resolve report',
      error: error.message
    });
  }
};

// ========================================
// @desc    Get system-wide analytics
// @route   GET /api/admin/analytics
// @access  Private (Admin role)
// ========================================
exports.getSystemAnalytics = async (req, res) => {
  try {
    // User statistics
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalRetailers = await User.countDocuments({ role: 'retailer' });
    const approvedRetailers = await User.countDocuments({ 
      role: 'retailer', 
      isApproved: true 
    });
    const pendingRetailers = await User.countDocuments({ 
      role: 'retailer', 
      isApproved: false 
    });
    const blockedUsers = await User.countDocuments({ isBlocked: true });

    // Product statistics
    const totalProducts = await Product.countDocuments();
    const activeProducts = await Product.countDocuments({ isActive: true });

    // Scan statistics
    const totalScans = await Scan.countDocuments();
    const genuineScans = await Scan.countDocuments({ authenticityResult: 'Genuine' });
    const suspiciousScans = await Scan.countDocuments({ authenticityResult: 'Suspicious' });
    const fakeScans = await Scan.countDocuments({ authenticityResult: 'Fake' });

    // Report statistics
    const totalReports = await Report.countDocuments();
    const pendingReports = await Report.countDocuments({ status: 'pending' });
    const resolvedReports = await Report.countDocuments({ status: 'resolved' });

    // Category-wise product distribution
    const categoryDistribution = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Brand-wise statistics
    const brandStats = await Product.aggregate([
      {
        $group: {
          _id: '$brand',
          totalProducts: { $sum: 1 },
          totalScans: { $sum: '$totalScans' },
          genuineScans: { $sum: '$genuineScans' },
          fakeScans: { $sum: '$fakeScans' }
        }
      },
      { $sort: { totalScans: -1 } },
      { $limit: 10 }
    ]);

    // Recent scans trend (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const scanTrend = await Scan.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 },
          genuine: {
            $sum: { $cond: [{ $eq: ['$authenticityResult', 'Genuine'] }, 1, 0] }
          },
          suspicious: {
            $sum: { $cond: [{ $eq: ['$authenticityResult', 'Suspicious'] }, 1, 0] }
          },
          fake: {
            $sum: { $cond: [{ $eq: ['$authenticityResult', 'Fake'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: {
          totalUsers,
          totalRetailers,
          approvedRetailers,
          pendingRetailers,
          blockedUsers
        },
        products: {
          totalProducts,
          activeProducts,
          categoryDistribution
        },
        scans: {
          totalScans,
          genuineScans,
          suspiciousScans,
          fakeScans,
          scanTrend
        },
        reports: {
          totalReports,
          pendingReports,
          resolvedReports
        },
        brandStats
      }
    });
  } catch (error) {
    console.error('Get system analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics',
      error: error.message
    });
  }
};

// ========================================
// @desc    Get location-based analytics
// @route   GET /api/admin/analytics/location
// @access  Private (Admin role)
// ========================================
exports.getLocationAnalytics = async (req, res) => {
  try {
    // Get scans with location data
    const locationScans = await Scan.aggregate([
      { 
        $match: { 
          'location.address': { $exists: true, $ne: null } 
        } 
      },
      {
        $group: {
          _id: '$location.address',
          totalScans: { $sum: 1 },
          genuineScans: {
            $sum: { $cond: [{ $eq: ['$authenticityResult', 'Genuine'] }, 1, 0] }
          },
          suspiciousScans: {
            $sum: { $cond: [{ $eq: ['$authenticityResult', 'Suspicious'] }, 1, 0] }
          },
          fakeScans: {
            $sum: { $cond: [{ $eq: ['$authenticityResult', 'Fake'] }, 1, 0] }
          }
        }
      },
      { $sort: { totalScans: -1 } },
      { $limit: 20 }
    ]);

    // Get reports with location data
    const locationReports = await Report.aggregate([
      { 
        $match: { 
          'location.address': { $exists: true, $ne: null } 
        } 
      },
      {
        $group: {
          _id: '$location.address',
          totalReports: { $sum: 1 }
        }
      },
      { $sort: { totalReports: -1 } },
      { $limit: 20 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        scansByLocation: locationScans,
        reportsByLocation: locationReports
      }
    });
  } catch (error) {
    console.error('Get location analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch location analytics',
      error: error.message
    });
  }
};