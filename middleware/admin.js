const adminMiddleware = (req, res, next) => {
  const role = req.user?.role;
  if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
    next();
  } else {
    res.status(403).json({ error: 'Admin access required' });
  }
};

module.exports = adminMiddleware;
