const mongoose = require("mongoose");

const guestSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  address: { type: String, default: "" },
  city: { type: String, default: "" },
  country: { type: String, default: "" },
  identityType: { type: String, enum: ["Passport", "National ID", "Other"], default: "National ID" },
  identityNumber: { type: String, default: "" },
  preferences: [{ type: String }],
  notes: { type: String, default: "" },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

guestSchema.index({ email:  1 });
module.exports = mongoose.model("Guest", guestSchema);
