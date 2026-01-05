const router = require('express').Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// 1. GET ALL ADMINS
router.get('/admins', async (req, res) => {
  try {
    const admins = await User.find({ role: 'ADMIN' }).select('-password');
    res.json(admins);
  } catch (err) {
    res.status(500).json({ message: "Error fetching admins" });
  }
});

// 2. CREATE NEW ADMIN
router.post('/create-admin', async (req, res) => {
  const { name, phone, password, companyName } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const newAdmin = new User({
      name,
      phone,
      password: hashedPassword,
      role: 'ADMIN',
      companyName,
      status: 'ACTIVE',
      chitGroupIds: [] // Initialized empty for multiple chits later
    });
    await newAdmin.save();
    res.status(201).json({ message: "Admin created successfully" });
  } catch (err) {
    res.status(400).json({ message: "Phone number already exists" });
  }
});

// 3. TOGGLE ADMIN STATUS (Active/Inactive)
router.patch('/toggle-status/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.status = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    await user.save();
    res.json({ message: `Admin is now ${user.status}`, status: user.status });
  } catch (err) {
    res.status(400).json({ message: "Update failed" });
  }
});

module.exports = router;