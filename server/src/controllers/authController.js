const User = require('../models/User');

// ========================================
// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
// ========================================
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, role, businessName, businessLicense, address } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Validate retailer-specific fields
    if (role === 'retailer') {
      if (!businessName || !businessLicense) {
        return res.status(400).json({
          success: false,
          message: 'Business name and license are required for retailers'
        });
      }
    }

    // Create user
    const userData = {
      name,
      email: email.toLowerCase(),
      password,
      phone,
      role: role || 'user',
      ...(role === 'retailer' && {
        businessName,
        businessLicense,
        address,
        isApproved: false // Retailers need admin approval
      })
    };

    const user = await User.create(userData);

    // Generate token
    const token = user.generateToken();

    res.status(201).json({
      success: true,
      message: role === 'retailer' 
        ? 'Registration successful! Your account is pending admin approval.' 
        : 'Registration successful!',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isApproved: user.isApproved
        }
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
};

// ========================================
// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
// ========================================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Check if user exists (include password field)
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if user is blocked
    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been blocked. Please contact admin.'
      });
    }

    // Verify password
    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if retailer is approved
    if (user.role === 'retailer' && !user.isApproved) {
      return res.status(403).json({
        success: false,
        message: 'Your account is pending approval from admin. You will be notified once approved.'
      });
    }

    // Generate token
    const token = user.generateToken();

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isApproved: user.isApproved,
          ...(user.role === 'retailer' && {
            businessName: user.businessName
          })
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

// ========================================
// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
// ========================================
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          isApproved: user.isApproved,
          isBlocked: user.isBlocked,
          ...(user.role === 'retailer' && {
            businessName: user.businessName,
            businessLicense: user.businessLicense,
            address: user.address
          }),
          createdAt: user.createdAt
        }
      }
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user details',
      error: error.message
    });
  }
};

// ========================================
// @desc    Update user password
// @route   PUT /api/auth/update-password
// @access  Private
// ========================================
exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new password'
      });
    }

    // Get user with password
    const user = await User.findById(req.user.id).select('+password');

    // Verify current password
    const isPasswordMatch = await user.comparePassword(currentPassword);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    // Generate new token
    const token = user.generateToken();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully',
      data: { token }
    });
  } catch (error) {
    console.error('Update password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update password',
      error: error.message
    });
  }
};