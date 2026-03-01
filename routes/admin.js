const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const ChitGroup = require('../models/ChitGroup');

// --- API 1: CREATE NEW MEMBER ---
router.post('/create-member', async (req, res) => {
  const { name, phone, password = '12345', createdBy = 'Admin' } = req.body;
  try {
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ message: "User with this phone already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name, phone, password: hashedPassword, role: 'MEMBER', createdBy });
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
// Assigns member to first available slot (slot-based, same as assign-member)
router.post('/map-to-group', async (req, res) => {
  const { memberId, chitGroupId } = req.body;
  try {
    const group = await ChitGroup.findById(chitGroupId);
    if (!group) return res.status(404).json({ message: "Group not found" });

    const members = group.members || [];
    const memberIdStr = String(memberId);

    for (let i = 0; i < group.membersCount; i++) {
      const slotVal = members[i];
      const slotId = slotVal?._id ? String(slotVal._id) : slotVal ? String(slotVal) : null;
      if (!slotId) {
        const updatePath = `members.${i}`;
        await ChitGroup.findByIdAndUpdate(chitGroupId, { $set: { [updatePath]: memberId } });
        return res.status(200).json({ message: "Member mapped to slot", slotIndex: i });
      }
      if (slotId === memberIdStr) {
        return res.status(400).json({ message: "Member is already in this group" });
      }
    }

    res.status(400).json({ message: "No empty slots available in this group" });
  } catch (err) {
    res.status(400).json({ message: "Error mapping member", error: err.message });
  }
});

// PATCH: Update member
router.patch('/members/:memberId', async (req, res) => {
  try {
    const { name, phone } = req.body;
    const update = {};
    if (name != null) update.name = name;
    if (phone != null) update.phone = phone;

    const member = await User.findByIdAndUpdate(
      req.params.memberId,
      update,
      { new: true }
    ).select('-password');
    if (!member) return res.status(404).json({ message: "Member not found" });
    res.json(member);
  } catch (err) {
    res.status(400).json({ message: "Update failed", error: err.message });
  }
});

// DELETE: Remove member (only if not in any group with auctions)
router.delete('/members/:memberId', async (req, res) => {
  try {
    const ChitGroup = require('../models/ChitGroup');
    const Auction = require('../models/Auction');
    const groupsWithMember = await ChitGroup.find({ members: req.params.memberId });
    for (const g of groupsWithMember) {
      const hasAuctions = await Auction.exists({ groupId: g._id });
      if (hasAuctions) {
        return res.status(400).json({ message: "Cannot delete member in group with auction history" });
      }
    }
    await ChitGroup.updateMany(
      { members: req.params.memberId },
      { $pull: { members: req.params.memberId } }
    );
    const member = await User.findByIdAndDelete(req.params.memberId);
    if (!member) return res.status(404).json({ message: "Member not found" });
    res.json({ message: "Member deleted" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed", error: err.message });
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