const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true, trim: true },
  roomType: {
    type: String,
    required: true,
    enum: ["Single", "Double", "Deluxe", "Suite", "Family"]
  },
  price: { type: Number, required: true, min: 0 },
  capacity: { type: Number, required: true, min: 1 },
  description: { type: String, default: "" },
  image: { type: String, default: "" },
  status: {
    type: String,
    enum: ["Available", "Occupied", "Cleaning", "Maintenance"],
    default: "Available"
  },
  amenities: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model("Room", roomSchema);
