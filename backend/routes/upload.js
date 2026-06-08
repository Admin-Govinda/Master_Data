const express = require('express');
const { protect, adminOnly } = require('../middleware/auth');
const {
  uploadSingle,
  uploadMultiple,
  deleteFile,
  getFileInfo
} = require('../controllers/uploadController');

const router = express.Router();

// Admin only routes
router.post('/single', protect, adminOnly, uploadSingle);
router.post('/multiple', protect, adminOnly, uploadMultiple);
router.delete('/:filename', protect, adminOnly, deleteFile);
router.get('/:filename', protect, adminOnly, getFileInfo);

module.exports = router;
