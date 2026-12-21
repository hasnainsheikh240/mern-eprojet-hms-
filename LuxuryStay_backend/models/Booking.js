const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  bookingNumber: { type: String, required: true, unique: true },
  room: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
  guest: { type: mongoose.Schema.Types.ObjectId, ref: "Guest", default: null },
  guestName: { type: String, required: true },
  guestEmail: { type: String, required: true },
  guestPhone: { type: String, required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  guests: { type: Number, required: true, min: 1 },
  totalAmount: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ["Confirmed", "Checked In", "Checked Out", "Cancelled"],
    default: "Confirmed"
  },
  paymentStatus: { type: String, enum: ["Pending", "Paid"], default: "Pending" }
}, { timestamps: true });

bookingSchema.index({ room: 1, checkIn: 1, checkOut: 1, status: 1 });
module.exports = mongoose.model("Booking", bookingSchema);
