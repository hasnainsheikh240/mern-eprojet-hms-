const Room = require("../models/Room");

const addRoom = async (req, res) => {
  try {
    const { roomNumber, roomType, price, capacity } = req.body;
    if (!roomNumber || !roomType || price === undefined || capacity === undefined) {
      return res.status(400).json({ success: false, message: "Room number, type, price and capacity are required" });
    }
    const room = await Room.create(req.body);
    res.status(201).json({ success: true, message: "Room added", room });
  } catch (error) {
    res.status(error.code === 11000 ? 409 : 400).json({ success: false, message: error.code === 11000 ? "Room number already exists" : error.message });
  }
};

const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find().sort({ createdAt: -1 });
    res.json({ success: true, count: rooms.length, rooms });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
};

const getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ success: false, message: "Room not found" });
    res.json({ success: true, room });
  } catch (error) { res.status(400).json({ success: false, message: "Invalid room ID" }); }
};

const updateRoom = async (req, res) => {
  try {
    const allowed = ["roomNumber", "roomType", "price", "capacity", "description", "image", "status", "amenities"];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    const room = await Room.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!room) return res.status(404).json({ success: false, message: "Room not found" });
    res.json({ success: true, message: "Room updated", room });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

const deleteRoom = async (req, res) => {
  try {
    const Booking = require("../models/Booking");
    const hasBookings = await Booking.exists({ room: req.params.id, status: { $in: ["Confirmed", "Checked In"] } });
    if (hasBookings) return res.status(409).json({ success: false, message: "Room has active bookings and cannot be deleted" });
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) return res.status(404).json({ success: false, message: "Room not found" });
    res.json({ success: true, message: "Room deleted" });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

module.exports = { addRoom, getRooms, getRoomById, updateRoom, deleteRoom };
