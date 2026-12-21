const Maintenance = require("../models/Maintenance");
const Room = require("../models/Room");
const User = require("../models/User");

const createMaintenance = async (req, res) => {
  try {
    const { room, title, description, priority } = req.body;
    if (!room || !title || !description) return res.status(400).json({ success: false, message: "Room, title and description are required" });
    const roomDoc = await Room.findById(room);
    if (!roomDoc) return res.status(404).json({ success: false, message: "Room not found" });
    const maintenance = await Maintenance.create({ room, title, description, priority, reportedBy: req.user.id });
    roomDoc.status = "Maintenance";
    await roomDoc.save();
    res.status(201).json({ success: true, message: "Maintenance request created", maintenance });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

const getMaintenance = async (req, res) => {
  try {
    const maintenance = await Maintenance.find().populate("room", "roomNumber roomType status").populate("reportedBy", "name email").populate("assignedTo", "name email").sort({ createdAt: -1 });
    res.json({ success: true, count: maintenance.length, maintenance });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
};

const assignMaintenance = async (req, res) => {
  try {
    const { assignedTo } = req.body;
    const staff = await User.findOne({ _id: assignedTo, role: "housekeeping", isActive: true });
    if (!staff) return res.status(400).json({ success: false, message: "Active staff member not found" });
    const maintenance = await Maintenance.findByIdAndUpdate(req.params.id, { assignedTo, status: "In Progress" }, { new: true, runValidators: true });
    if (!maintenance) return res.status(404).json({ success: false, message: "Maintenance request not found" });
    res.json({ success: true, message: "Maintenance assigned", maintenance });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

const completeMaintenance = async (req, res) => {
  try {
    const maintenance = await Maintenance.findById(req.params.id);
    if (!maintenance) return res.status(404).json({ success: false, message: "Maintenance request not found" });
    maintenance.status = "Completed";
    maintenance.completedAt = new Date();
    await maintenance.save();
    const openIssue = await Maintenance.exists({ room: maintenance.room, _id: { $ne: maintenance._id }, status: { $ne: "Completed" } });
    const room = await Room.findById(maintenance.room);
    if (room && !openIssue && room.status === "Maintenance") { room.status = "Available"; await room.save(); }
    res.json({ success: true, message: "Maintenance completed", maintenance });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

module.exports = { createMaintenance, getMaintenance, assignMaintenance, completeMaintenance };
