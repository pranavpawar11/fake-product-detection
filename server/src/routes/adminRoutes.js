const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getPendingRetailers,
  approveRetailer,
  blockUser,
  getAllUsers,
  getAllReports,
  updateReportStatus,
  resolveReport,
  getSystemAnalytics,
  getLocationAnalytics
} = require('../controllers/adminController');

// All routes are protected and admin-only
router.use(protect);
router.use(authorize('admin'));

// User management
router.get('/users', getAllUsers);
router.get('/pending-retailers', getPendingRetailers);
router.put('/approve-retailer/:id', approveRetailer);
router.put('/block-user/:id', blockUser);

// Report management
router.get('/reports', getAllReports);
router.put('/reports/:id', updateReportStatus);
router.put('/reports/:id/resolve', resolveReport);

// Analytics
router.get('/analytics', getSystemAnalytics);
router.get('/analytics/location', getLocationAnalytics);

module.exports = router;