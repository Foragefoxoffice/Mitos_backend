const express = require("express");
const rateLimit = require("express-rate-limit");
const nodemailer = require("nodemailer");

const router = express.Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false });
const ADMIN_EMAIL = "arunkumarddd12@gmail.com";

router.post("/", limiter, async (req, res) => {
  const { type, name, company, email, phone, country, category, message } = req.body || {};
  const clean = (value, max = 2000) => typeof value === "string" ? value.trim().slice(0, max) : "";
  const fields = {
    type: clean(type, 100), name: clean(name, 120), company: clean(company, 160),
    email: clean(email, 254), phone: clean(phone, 50), country: clean(country, 100),
    category: clean(category, 160), message: clean(message, 5000),
  };
  if (!fields.name || !fields.email || !fields.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    return res.status(400).json({ ok: false, error: "Please provide a valid name, email, and message." });
  }
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.error("Enquiry email unavailable: SMTP environment is incomplete");
    return res.status(503).json({ ok: false, error: "Email service is not configured." });
  }
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT || 587) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    const text = [
      `Enquiry type: ${fields.type}`, `Name: ${fields.name}`, `Company: ${fields.company}`,
      `Email: ${fields.email}`, `Phone: ${fields.phone}`, `Country: ${fields.country}`,
      `Product category: ${fields.category}`, "", "Message:", fields.message,
    ].join("\n");
    await transporter.sendMail({
      from: `Jay Jay Agencies Website <${process.env.SMTP_USER}>`,
      to: ADMIN_EMAIL,
      replyTo: fields.email,
      subject: `Website enquiry: ${fields.type || "General"} — ${fields.company || fields.name}`,
      text,
    });
    return res.json({ ok: true, message: "Enquiry sent successfully." });
  } catch (error) {
    console.error("Failed to send Jay Jay enquiry:", error.message);
    return res.status(502).json({ ok: false, error: "Could not send the enquiry. Please try again later." });
  }
});

module.exports = router;
