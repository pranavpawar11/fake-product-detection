const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  uploadProductImages,
  handleMulterError
} = require('../middleware/uploadMiddleware');
const {
  addProduct,
  getMyProducts,
  getProduct,
  updateProduct,
  addSerialNumbers,
  toggleQRStatus,
  downloadQRCode,
  bulkDownloadQRCodes,
  getScanActivity,
  getReports,
  respondToReport,
  getAnalytics
} = require('../controllers/retailerController');

// All routes are protected and retailer-only
router.use(protect);
router.use(authorize('retailer'));

// Product management
router.post('/products', uploadProductImages, handleMulterError, addProduct);
router.get('/products', getMyProducts);
router.get('/products/:id', getProduct);
router.put('/products/:id', uploadProductImages, handleMulterError, updateProduct);

// QR Code management
router.put('/products/:id/toggle-qr', toggleQRStatus);
router.get('/products/:id/qr-code', downloadQRCode);
router.post('/products/bulk-qr-download', bulkDownloadQRCodes);

// Serial number management
router.post('/products/:id/serial-numbers', addSerialNumbers);

// Scan activity
router.get('/scan-activity', getScanActivity);

// Reports
router.get('/reports', getReports);
router.put('/reports/:id/respond', respondToReport);

// Analytics
router.get('/analytics', getAnalytics);

module.exports = router;