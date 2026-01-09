const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  uploadScanImage,
  uploadReportImages,
  handleMulterError
} = require('../middleware/uploadMiddleware');
const {
  scanProduct,
  verifySerial,
  getScanHistory,
  reportFakeProduct,
  getMyReports
} = require('../controllers/userController');

// All routes are protected and user-only
router.use(protect);
router.use(authorize('user'));

// Scan product
router.post('/scan-product', uploadScanImage, handleMulterError, scanProduct);

// Verify serial number
router.post('/verify-serial', verifySerial);

// Get scan history
router.get('/scan-history', getScanHistory);

// Report fake product
router.post('/report-fake', uploadReportImages, handleMulterError, reportFakeProduct);

// Get user's reports
router.get('/my-reports', getMyReports);

module.exports = router;