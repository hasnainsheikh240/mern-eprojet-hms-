const Housekeeping = require("../models/Housekeeping");
const Room = require("../models/Room");
const User = require("../models/User");

const createTask = async (req, res) => {
  try {
    const { room, assignedTo, taskType, description, priority } = req.body;
    if (!room || !assignedTo) return res.status(400).json({ success: false, message: "Room and assigned staff are required" });
    if (!(await Room.findById(room))) return res.status(404).json({ success: false, message: "Room not found" });
    const staff = await User.findOne({ _id: assignedTo, role: "housekeeping", isActive: true });
    if (!staff) return res.status(400).json({ success: false, message: "Active housekeeping staff not found" });
    const task = await Housekeeping.create({ room, assignedTo, taskType, description, priority });
    res.status(201).json({ success: true, message: "Housekeeping task created", task });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

const getTasks = async (req, res) => {
  try {
    const filter = req.user.role === "housekeeping" ? { assignedTo: req.user.id } : {};
    const tasks = await Housekeeping.find(filter).populate("room", "roomNumber roomType status").populate("assignedTo", "name email role").sort({ createdAt: -1 });
    res.json({ success: true, count: tasks.length, tasks });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
};

const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Pending", "In Progress", "Completed"].includes(status)) return res.status(400).json({ success: false, message: "Invalid task status" });
    const filter = { _id: req.params.id };
    if (req.user.role === "housekeeping") filter.assignedTo = req.user.id;
    const task = await Housekeeping.findOne(filter);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    task.status = status;
    task.completedAt = status === "Completed" ? new Date() : null;
    await task.save();
    const room = await Room.findById(task.room);
    if (room && room.status !== "Occupied" && room.status !== "Maintenance") {
      room.status = status === "Completed" ? "Available" : "Cleaning";
      await room.save();
    }
    res.json({ success: true, message: "Task status updated", task });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

module.exports = { createTask, getTasks, updateTaskStatus };
