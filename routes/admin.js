const router = require('express').Router();
const User = require('../models/User');
const ChitGroup = require('../models/ChitGroup');

// --- API 1: CREATE NEW MEMBER ---
// Use this to add a person to your database for the first time
router.post('/create-member', async (req, res) => {
  const { name, phone, password="12345", createdBy="Admin" } = req.body;
  try {
    // Check if phone already exists
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ message: "User with this phone already exists" });
    }

    const newUser = new User({ name, phone, password, role: 'MEMBER', createdBy });
    const savedMember = await newUser.save();

    res.status(201).json({ 
      message: "Member Identity Created", 
      memberId: savedMember._id 
    });
  } catch (err) {
    res.status(400).json({ message: "Error creating member", error: err.message });
  }
});

// --- API 2: MAP MEMBER TO GROUP ---
// Use this to add an existing member ID to a specific group
router.post('/map-to-group', async (req, res) => {
  const { memberId, chitGroupId } = req.body;
  try {
    // 1. Check if the group exists
    const group = await ChitGroup.findById(chitGroupId);
    if (!group) return res.status(404).json({ message: "Group not found" });

    // 2. Check if member is already in this group
    if (group.members.includes(memberId)) {
      return res.status(400).json({ message: "Member is already in this group" });
    }

    // 3. Add Member ID to the Group's member array
    await ChitGroup.findByIdAndUpdate(chitGroupId, {
      $push: { members: memberId }
    });

    res.status(200).json({ message: "Member successfully mapped to group" });
  } catch (err) {
    res.status(400).json({ message: "Error mapping member", error: err.message });
  }
});

// GET ALL MEMBERS CREATED BY A SPECIFIC ADMIN
router.get('/all-members/:adminId', async (req, res) => {
  try {
    const { adminId } = req.params;

    // Find all users where the role is MEMBER and createdBy matches the Admin
    const members = await User.find({ 
      createdBy: adminId, 
      role: 'MEMBER' 
    })
    .sort({ createdAt: -1 }) // Newest first
    .select('-password'); // Never send passwords back to the frontend

    res.status(200).json(members);
  } catch (err) {
    res.status(500).json({ 
      message: "Error fetching member list", 
      error: err.message 
    });
  }
});

module.exports = router;