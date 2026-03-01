const superAdminMiddleware = (req, res, next) => {
  if (req.user?.role === 'SUPER_ADMIN') {
    next();
  } else {
    res.status(403).json({ error: 'Super admin access required' });
  }
};

module.exports = superAdminMiddleware;
