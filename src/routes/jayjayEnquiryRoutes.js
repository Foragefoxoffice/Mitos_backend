const express = require("express");
const rateLimit = require("express-rate-limit");
const nodemailer = require("nodemailer");

const router = express.Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false });
const ADMIN_EMAIL = "arunkumarddd12@gmail.com";
const SMTP_CONFIG = {
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: "forgefoxoffice@gmail.com",
    pass: "rirh pset plvr lhkc".replace(/\s/g, ""),
  },
};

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
  try {
    const transporter = nodemailer.createTransport(SMTP_CONFIG);
    const text = [
      `Enquiry type: ${fields.type}`, `Name: ${fields.name}`, `Company: ${fields.company}`,
      `Email: ${fields.email}`, `Phone: ${fields.phone}`, `Country: ${fields.country}`,
      `Product category: ${fields.category}`, "", "Message:", fields.message,
    ].join("\n");
    await transporter.sendMail({
      from: `Jay Jay Agencies Website <${SMTP_CONFIG.auth.user}>`,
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
