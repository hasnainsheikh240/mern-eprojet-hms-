const Guest = require("../models/Guest");
const Booking = require("../models/Booking");

const addGuest = async (req, res) => {
  try {
    const { fullName, email, phone } = req.body;
    if (!fullName || !email || !phone) return res.status(400).json({ success: false, message: "Name, email and phone are required" });
    const guest = await Guest.create({ ...req.body, email: email.toLowerCase().trim() });
    res.status(201).json({ success: true, message: "Guest added", guest });
  } catch (error) { res.status(error.code === 11000 ? 409 : 400).json({ success: false, message: error.message }); }
};

const getGuests = async (req, res) => {
  try {
    const guests = await Guest.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ success: true, count: guests.length, guests });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
};

const getGuestById = async (req, res) => {
  try {
    const guest = await Guest.findOne({ _id: req.params.id, isActive: true });
    if (!guest) return res.status(404).json({ success: false, message: "Guest not found" });
    res.json({ success: true, guest });
  } catch (error) { res.status(400).json({ success: false, message: "Invalid guest ID" }); }
};

const updateGuest = async (req, res) => {
  try {
    const fields = ["fullName", "email", "phone", "address", "city", "country", "identityType", "identityNumber", "preferences", "notes"];
    const updates = {};
    fields.forEach((field) => { if (req.body[field] !== undefined) updates[field] = req.body[field]; });
    if (updates.email) updates.email = updates.email.toLowerCase().trim();
    const guest = await Guest.findOneAndUpdate({ _id: req.params.id, isActive: true }, updates, { new: true, runValidators: true });
    if (!guest) return res.status(404).json({ success: false, message: "Guest not found" });
    res.json({ success: true, message: "Guest updated", guest });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

const deleteGuest = async (req, res) => {
  try {
    const guest = await Guest.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!guest) return res.status(404).json({ success: false, message: "Guest not found" });
    res.json({ success: true, message: "Guest deactivated" });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

const searchGuest = async (req, res) => {
  try {
    const term = String(req.query.search || "").trim();
    if (!term) return res.status(400).json({ success: false, message: "Search term is required" });
    const safe = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const guests = await Guest.find({
      isActive: true,
      $or: [
        { fullName: { $regex: safe, $options: "i" } },
        { email: { $regex: safe, $options: "i" } },
        { phone: { $regex: safe, $options: "i" } }
      ]
    });
    res.json({ success: true, count: guests.length, guests });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
};

const getGuestBookings = async (req, res) => {
  try {
    const guest = await Guest.findById(req.params.id);
    if (!guest) return res.status(404).json({ success: false, message: "Guest not found" });
    const bookings = await Booking.find({ guest: guest._id }).populate("room", "roomNumber roomType").sort({ createdAt: -1 });
    res.json({ success: true, count: bookings.length, bookings });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

module.exports = { addGuest, getGuests, getGuestById, updateGuest, deleteGuest, searchGuest, getGuestBookings };
