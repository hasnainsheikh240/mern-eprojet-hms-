const Booking = require("../models/Booking");
const Room = require("../models/Room");
const Guest = require("../models/Guest");

const validDates = (checkIn, checkOut) => {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  return Number.isFinite(start.getTime()) && Number.isFinite(end.getTime()) && end > start;
};

const hasConflict = (roomId, checkIn, checkOut, excludeId) => {
  const query = {
    room: roomId,
    status: { $in: ["Confirmed", "Checked In"] },
    checkIn: { $lt: new Date(checkOut) },
    checkOut: { $gt: new Date(checkIn) }
  };
  if (excludeId) query._id = { $ne: excludeId };
  return Booking.exists(query);
};

const checkAvailability = async (req, res) => {
  try {
    const { checkIn, checkOut } = req.query;
    if (!validDates(checkIn, checkOut)) return res.status(400).json({ success: false, message: "Valid check-in and check-out dates are required" });
    const rooms = await Room.find({ status: "Available" });
    const available = [];
    for (const room of rooms) if (!(await hasConflict(room._id, checkIn, checkOut))) available.push(room);
    res.json({ success: true, count: available.length, rooms: available });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
};

const createBooking = async (req, res) => {
  try {
    const { roomId, guestName, guestEmail, guestPhone, checkIn, checkOut, guests } = req.body;
    if (!roomId || !guestName || !guestEmail || !guestPhone || !checkIn || !checkOut || guests === undefined) {
      return res.status(400).json({ success: false, message: "Please provide all booking details" });
    }
    if (!validDates(checkIn, checkOut) || new Date(checkIn) < new Date(new Date().setHours(0,0,0,0))) {
      return res.status(400).json({ success: false, message: "Invalid booking dates" });
    }
    if (!Number.isInteger(Number(guests)) || Number(guests) < 1) return res.status(400).json({ success: false, message: "Guest count must be a positive whole number" });
    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ success: false, message: "Room not found" });
    if (room.status !== "Available") return res.status(409).json({ success: false, message: "Room is not currently available" });
    if (Number(guests) > room.capacity) return res.status(400).json({ success: false, message: "Guest count exceeds room capacity" });
    if (await hasConflict(roomId, checkIn, checkOut)) return res.status(409).json({ success: false, message: "Room is already booked for these dates" });

    const normalizedEmail = guestEmail.toLowerCase().trim();
    let guest = await Guest.findOne({ email: normalizedEmail });
    if (!guest) {
      guest = await Guest.create({ fullName: guestName, email: normalizedEmail, phone: guestPhone });
    } else if (!guest.isActive) {
      return res.status(400).json({ success: false, message: "Guest record is inactive" });
    }

    const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / 86400000);
    const booking = await Booking.create({
      bookingNumber: `LS-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      room: roomId, guest: guest._id,
      guestName, guestEmail: normalizedEmail, guestPhone,
      checkIn: new Date(checkIn), checkOut: new Date(checkOut),
      guests: Number(guests), totalAmount: nights * room.price
    });
    res.status(201).json({ success: true, message: "Booking created", booking });
  } catch (error) { res.status(error.code === 11000 ? 409 : 400).json({ success: false, message: error.message }); }
};

const getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().populate("room", "roomNumber roomType price").populate("guest", "fullName email phone").sort({ createdAt: -1 });
    res.json({ success: true, count: bookings.length, bookings });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
};

const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("room", "roomNumber roomType price").populate("guest", "fullName email phone");
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
    res.json({ success: true, booking });
  } catch (error) { res.status(400).json({ success: false, message: "Invalid booking ID" }); }
};

const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
    if (booking.status !== "Confirmed") return res.status(400).json({ success: false, message: "Only confirmed bookings can be cancelled" });
    booking.status = "Cancelled";
    await booking.save();
    res.json({ success: true, message: "Booking cancelled", booking });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

const checkInBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
    if (booking.status !== "Confirmed") return res.status(400).json({ success: false, message: "Booking is not confirmed" });
    const now = new Date();
    if (now < booking.checkIn || now >= booking.checkOut) return res.status(400).json({ success: false, message: "Outside check-in period" });
    const room = await Room.findById(booking.room);
    if (!room || room.status !== "Available") return res.status(409).json({ success: false, message: "Room is not ready for check-in" });
    booking.status = "Checked In";
    room.status = "Occupied";
    await booking.save();
    await room.save();
    res.json({ success: true, message: "Guest checked in", booking });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

const checkOutBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
    if (booking.status !== "Checked In") return res.status(400).json({ success: false, message: "Guest is not checked in" });
    const room = await Room.findById(booking.room);
    booking.status = "Checked Out";
    if (room) { room.status = "Cleaning"; await room.save(); }
    await booking.save();
    res.json({ success: true, message: "Guest checked out", booking });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

module.exports = { checkAvailability, createBooking, getBookings, getBookingById, cancelBooking, checkInBooking, checkOutBooking };
