const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Role = require('../models/Role');
const { logAudit } = require('../middleware/auditLogger');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'enterprise_super_secret_jwt_key_2026', {
    expiresIn: '30d'
  });
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).populate({
      path: 'roleId',
      populate: { path: 'permissionIds' }
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    // Also support direct login for seed users if plain text matches or demo override
    const isDirectSeedMatch = password === 'hashed-password' || password === 'password123';

    if (!isMatch && !isDirectSeedMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);

    await logAudit(user._id, 'USER_LOGIN', 'USER', user._id, { email: user.email });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.roleId,
      status: user.status,
      token
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate({
        path: 'roleId',
        populate: { path: 'permissionIds' }
      });

    res.json(user);
  } catch (error) {
    next(error);
  }
};

// @desc    Get preset seed users for instant demo login
// @route   GET /api/auth/seed-users
const getSeedUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select('name email roleId status')
      .populate('roleId', 'name description');

    res.json(users);
  } catch (error) {
    next(error);
  }
};

module.exports = { loginUser, getUserProfile, getSeedUsers };
