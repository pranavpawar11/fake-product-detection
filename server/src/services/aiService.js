const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://10.71.206.31:5001';

/**
 * Compare two images using AI service (supports multiple reference images)
 * @param {string|Array} originalImagePath - Path(s) to original product image(s)
 * @param {string} scannedImagePath - Path to scanned image
 * @returns {Promise<Object>} - Comparison result with similarity score and authenticity
 */
exports.compareImages = async (originalImagePath, scannedImagePath) => {
  try {
    // Construct full paths
    let originalPaths = Array.isArray(originalImagePath) ? originalImagePath : [originalImagePath];
    originalPaths = originalPaths.map(p => path.join(__dirname, '../..', p));
    
    const scannedFullPath = path.join(__dirname, '../..', scannedImagePath);

    // Check if scanned file exists
    if (!fs.existsSync(scannedFullPath)) {
      throw new Error(`Scanned image not found: ${scannedImagePath}`);
    }

    // Check if at least one original image exists
    const existingPaths = originalPaths.filter(p => fs.existsSync(p));
    if (existingPaths.length === 0) {
      throw new Error('No original images found');
    }

    // Send all paths to AI service
    const response = await axios.post(`${AI_SERVICE_URL}/compare-paths`, {
      originalImagePaths: existingPaths,
      scannedImagePath: scannedFullPath
    }, {
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (response.data && response.data.success) {
      return {
        success: true,
        similarityScore: response.data.data.similarityScore,
        averageScore: response.data.data.averageScore,
        scoresCount: response.data.data.scoresCount,
        authenticity: response.data.data.authenticity,
        message: response.data.data.message
      };
    } else {
      throw new Error('AI service returned unsuccessful response');
    }

  } catch (error) {
    console.error('AI Service Error:', error.message);

    if (error.code === 'ECONNREFUSED') {
      throw new Error('AI service is not running. Please start the AI service.');
    }

    if (error.code === 'ECONNABORTED') {
      throw new Error('AI service request timed out. Please try again.');
    }

    if (error.response && error.response.data) {
      throw new Error(error.response.data.message || 'AI service error');
    }

    throw new Error(`Failed to compare images: ${error.message}`);
  }
};

/**
 * Compare images using file buffers (alternative method)
 * @param {Buffer} originalImageBuffer - Original product image buffer
 * @param {Buffer} scannedImageBuffer - Scanned image buffer
 * @param {string} originalFilename - Original image filename
 * @param {string} scannedFilename - Scanned image filename
 * @returns {Promise<Object>} - Comparison result
 */
exports.compareImageBuffers = async (
  originalImageBuffer,
  scannedImageBuffer,
  originalFilename,
  scannedFilename
) => {
  try {
    const formData = new FormData();
    
    formData.append('originalImage', originalImageBuffer, originalFilename);
    formData.append('scannedImage', scannedImageBuffer, scannedFilename);

    const response = await axios.post(`${AI_SERVICE_URL}/compare`, formData, {
      timeout: 30000,
      headers: {
        ...formData.getHeaders()
      }
    });

    if (response.data && response.data.success) {
      return {
        success: true,
        similarityScore: response.data.data.similarityScore,
        authenticity: response.data.data.authenticity,
        message: response.data.data.message
      };
    } else {
      throw new Error('AI service returned unsuccessful response');
    }

  } catch (error) {
    console.error('AI Service Error:', error.message);

    if (error.code === 'ECONNREFUSED') {
      throw new Error('AI service is not running. Please start the AI service.');
    }

    if (error.code === 'ECONNABORTED') {
      throw new Error('AI service request timed out. Please try again.');
    }

    if (error.response && error.response.data) {
      throw new Error(error.response.data.message || 'AI service error');
    }

    throw new Error(`Failed to compare images: ${error.message}`);
  }
};

/**
 * Check if AI service is running
 * @returns {Promise<boolean>} - True if service is running
 */
exports.checkAIServiceHealth = async () => {
  try {
    const response = await axios.get(`${AI_SERVICE_URL}/health`, {
      timeout: 5000
    });

    return response.data && response.data.success;
  } catch (error) {
    console.error('AI Service health check failed:', error.message);
    return false;
  }
};

/**
 * Determine authenticity based on similarity score
 * @param {number} similarityScore - Similarity score (0-100)
 * @returns {string} - Authenticity classification
 */
exports.getAuthenticityFromScore = (similarityScore) => {
  if (similarityScore >= 90) {
    return 'Genuine';
  } else if (similarityScore >= 75) {
    return 'Suspicious';
  } else {
    return 'Fake';
  }
};