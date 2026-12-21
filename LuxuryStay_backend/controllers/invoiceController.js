const Invoice = require("../models/Invoice");
const Booking = require("../models/Booking");

const createInvoice = async (req, res) => {
  try {
    const { bookingId, serviceCharges = 0, taxRate = 0, paymentMethod = "Cash", notes = "" } = req.body;
    if (!bookingId) return res.status(400).json({ success: false, message: "Booking ID is required" });
    const services = Number(serviceCharges);
    const rate = Number(taxRate);
    if (!Number.isFinite(services) || services < 0 || !Number.isFinite(rate) || rate < 0 || rate > 100) {
      return res.status(400).json({ success: false, message: "Invalid service charges or tax rate" });
    }
    if (!["Cash", "Card", "Bank Transfer", "Other"].includes(paymentMethod)) return res.status(400).json({ success: false, message: "Invalid payment method" });
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
    if (booking.status === "Cancelled") return res.status(400).json({ success: false, message: "Cannot invoice a cancelled booking" });
    if (await Invoice.exists({ booking: bookingId })) return res.status(409).json({ success: false, message: "Invoice already exists for this booking" });
    const roomCharges = Number(booking.totalAmount);
    const subtotal = roomCharges + services;
    const taxAmount = Number((subtotal * rate / 100).toFixed(2));
    const totalAmount = Number((subtotal + taxAmount).toFixed(2));
    const invoice = await Invoice.create({
      invoiceNumber: `LS-INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      booking: booking._id, guestName: booking.guestName, guestEmail: booking.guestEmail,
      roomCharges, serviceCharges: services, taxRate: rate, taxAmount, totalAmount,
      issuedBy: req.user.id, paymentMethod, notes
    });
    res.status(201).json({ success: true, message: "Invoice generated", invoice });
  } catch (error) { res.status(error.code === 11000 ? 409 : 400).json({ success: false, message: error.message }); }
};

const getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find().populate("booking").populate("issuedBy", "name email role").sort({ createdAt: -1 });
    res.json({ success: true, count: invoices.length, invoices });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
};

const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate("booking").populate("issuedBy", "name email role");
    if (!invoice) return res.status(404).json({ success: false, message: "Invoice not found" });
    res.json({ success: true, invoice });
  } catch (error) { res.status(400).json({ success: false, message: "Invalid invoice ID" }); }
};

const recordPayment = async (req, res) => {
  try {
    const amount = Number(req.body.amount);
    const { paymentMethod } = req.body;
    if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ success: false, message: "Enter a valid payment amount" });
    if (!["Cash", "Card", "Bank Transfer", "Other"].includes(paymentMethod)) return res.status(400).json({ success: false, message: "Invalid payment method" });
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: "Invoice not found" });
    const balance = Number((invoice.totalAmount - invoice.paidAmount).toFixed(2));
    if (amount > balance) return res.status(400).json({ success: false, message: "Payment exceeds remaining balance" });
    invoice.paidAmount = Number((invoice.paidAmount + amount).toFixed(2));
    invoice.paymentMethod = paymentMethod;
    invoice.paymentStatus = invoice.paidAmount >= invoice.totalAmount ? "Paid" : "Partial";
    await invoice.save();
    res.json({ success: true, message: "Payment recorded", invoice, remainingBalance: Number((invoice.totalAmount - invoice.paidAmount).toFixed(2)) });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

const getBookingInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ booking: req.params.bookingId }).sort({ createdAt: -1 });
    res.json({ success: true, count: invoices.length, invoices });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

module.exports = { createInvoice, getInvoices, getInvoiceById, recordPayment, getBookingInvoices };
