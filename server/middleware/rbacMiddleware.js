const checkPermission = (requiredPermission) => {
  return (req, res, next) => {
    if (!req.user || !req.user.roleId) {
      return res.status(403).json({ message: 'Forbidden: No role assigned to user' });
    }

    const role = req.user.roleId;

    // ADMIN role bypasses permission checks
    if (role.name === 'ADMIN') {
      return next();
    }

    const permissions = role.permissionIds || [];
    const hasPermission = permissions.some(perm => perm.name === requiredPermission);

    if (!hasPermission) {
      return res.status(403).json({ 
        message: `Forbidden: Missing required permission '${requiredPermission}'`,
        userRole: role.name
      });
    }

    next();
  };
};

module.exports = { checkPermission };
