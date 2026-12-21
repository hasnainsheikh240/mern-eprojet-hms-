const mongoose = require("mongoose");

const housekeepingSchema = new mongoose.Schema({
  room: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  taskType: { type: String, enum: ["Cleaning", "Deep Cleaning", "Room Inspection"], default: "Cleaning" },
  description: { type: String, default: "" },
  status: { type: String, enum: ["Pending", "In Progress", "Completed"], default: "Pending" },
  priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
  completedAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model("Housekeeping", housekeepingSchema);
