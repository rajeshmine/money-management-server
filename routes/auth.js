const router = require('express').Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

router.post('/login', async (req, res) => {
  const { phone, password } = req.body;

  // 1. Find User
  const user = await User.findOne({ phone });
  if (!user) return res.status(400).json({ message: "User not found" });

  // 2. Check Password (In production, use bcrypt to compare)
  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.status(400).json({ message: "Invalid Password" });
  }
  // 3. Create Token
  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || 'secretkey',
    { expiresIn: '1d' }
  );

  res.json({ token, role: user.role, name: user.name, phone: user.phone, id: user._id, companyName: user.companyName });
});

module.exports = router;