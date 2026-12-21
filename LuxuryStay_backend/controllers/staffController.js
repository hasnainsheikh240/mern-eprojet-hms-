const User = require("../models/User");
const bcrypt = require("bcryptjs");

const staffRoles = ["manager", "receptionist", "housekeeping"];

const addStaff = async (req, res) => {
  try {
    const { name, email, password, role, phone, department } = req.body;
    if (!name || !email || !password || !role) return res.status(400).json({ success: false, message: "Name, email, password and role are required" });
    if (password.length < 8) return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
    if (!staffRoles.includes(role)) return res.status(400).json({ success: false, message: "Invalid staff role" });
    const normalizedEmail = email.toLowerCase().trim();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ success: false, message: "Email already exists" });
    const staff = await User.create({ name, email: normalizedEmail, password: await bcrypt.hash(password, 12), role, phone, department });
    res.status(201).json({ success: true, message: "Staff added", staff: { id: staff._id, name: staff.name, email: staff.email, role: staff.role, phone: staff.phone, department: staff.department, isActive: staff.isActive } });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

const getStaff = async (req, res) => {
  try {
    const staff = await User.find({ role: { $in: staffRoles } }).select("-password").sort({ createdAt: -1 });
    res.json({ success: true, count: staff.length, staff });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
};

const getStaffById = async (req, res) => {
  try {
    const staff = await User.findOne({ _id: req.params.id, role: { $in: staffRoles } }).select("-password");
    if (!staff) return res.status(404).json({ success: false, message: "Staff not found" });
    res.json({ success: true, staff });
  } catch (error) { res.status(400).json({ success: false, message: "Invalid staff ID" }); }
};

const updateStaff = async (req, res) => {
  try {
    const fields = ["name", "email", "phone", "department", "role"];
    const updates = {};
    fields.forEach((field) => { if (req.body[field] !== undefined) updates[field] = req.body[field]; });
    if (updates.role && !staffRoles.includes(updates.role)) return res.status(400).json({ success: false, message: "Invalid staff role" });
    if (updates.email) {
      updates.email = updates.email.toLowerCase().trim();
      if (await User.findOne({ email: updates.email, _id: { $ne: req.params.id } })) return res.status(409).json({ success: false, message: "Email already exists" });
    }
    const staff = await User.findOneAndUpdate({ _id: req.params.id, role: { $in: staffRoles } }, updates, { new: true, runValidators: true }).select("-password");
    if (!staff) return res.status(404).json({ success: false, message: "Staff not found" });
    res.json({ success: true, message: "Staff updated", staff });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

const deactivateStaff = async (req, res) => {
  try {
    if (req.params.id === req.user.id) return res.status(400).json({ success: false, message: "You cannot deactivate your own account" });
    const staff = await User.findOneAndUpdate({ _id: req.params.id, role: { $in: staffRoles } }, { isActive: false }, { new: true }).select("-password");
    if (!staff) return res.status(404).json({ success: false, message: "Staff not found" });
    res.json({ success: true, message: "Staff deactivated", staff });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

module.exports = { addStaff, getStaff, getStaffById, updateStaff, deactivateStaff };
