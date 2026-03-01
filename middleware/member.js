const memberMiddleware = (req, res, next) => {
  if (req.user?.role === 'MEMBER') {
    next();
  } else {
    res.status(403).json({ error: 'Member access required' });
  }
};

module.exports = memberMiddleware;
