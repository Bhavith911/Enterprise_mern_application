const Role = require('../models/Role');
const Permission = require('../models/Permission');
const User = require('../models/User');
const { logAudit } = require('../middleware/auditLogger');

// @desc    Get all roles with populated permissions
// @route   GET /api/rbac/roles
const getRoles = async (req, res, next) => {
  try {
    const roles = await Role.find().populate('permissionIds');
    res.json(roles);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all permissions
// @route   GET /api/rbac/permissions
const getPermissions = async (req, res, next) => {
  try {
    const permissions = await Permission.find().sort({ name: 1 });
    res.json(permissions);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users with their roles
// @route   GET /api/rbac/users
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate({
        path: 'roleId',
        populate: { path: 'permissionIds' }
      })
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Assign role to user
// @route   PUT /api/rbac/users/:userId/role
const updateUserRole = async (req, res, next) => {
  try {
    const { roleId } = req.body;
    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const role = await Role.findById(roleId);
    if (!role) {
      return res.status(404).json({ message: 'Role not found' });
    }

    user.roleId = role._id;
    await user.save();

    await logAudit(req.user._id, 'UPDATE_USER_ROLE', 'USER', user._id, {
      userName: user.name,
      newRole: role.name
    });

    const updatedUser = await User.findById(user._id)
      .select('-password')
      .populate({
        path: 'roleId',
        populate: { path: 'permissionIds' }
      });

    res.json(updatedUser);
  } catch (error) {
    next(error);
  }
};

module.exports = { getRoles, getPermissions, getUsers, updateUserRole };
